package io.ullmer.auth

import com.fasterxml.jackson.databind.ObjectMapper
import com.yubico.webauthn.FinishAssertionOptions
import com.yubico.webauthn.FinishRegistrationOptions
import com.yubico.webauthn.StartAssertionOptions
import com.yubico.webauthn.StartRegistrationOptions
import com.yubico.webauthn.data.AuthenticatorSelectionCriteria
import com.yubico.webauthn.data.PublicKeyCredential
import com.yubico.webauthn.data.PublicKeyCredentialCreationOptions
import com.yubico.webauthn.data.ResidentKeyRequirement
import com.yubico.webauthn.data.UserIdentity
import com.yubico.webauthn.data.UserVerificationRequirement
import com.yubico.webauthn.data.ByteArray as WebAuthnByteArray
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import jakarta.servlet.http.HttpSession
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.ResponseEntity
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.web.context.HttpSessionSecurityContextRepository
import org.springframework.web.bind.annotation.*
import java.security.MessageDigest

data class PasswordLoginRequest(val password: String)
data class PasskeyRegisterCompleteRequest(val credential: Map<String, Any>, val label: String?)
data class PasskeyLoginCompleteRequest(val credential: Map<String, Any>)

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val webAuthnService: WebAuthnService,
    private val objectMapper: ObjectMapper,
    @Value("\${app.admin.password}") private val adminPassword: String,
    @Value("\${app.admin.username:admin}") private val adminUsername: String
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val securityContextRepository = HttpSessionSecurityContextRepository()

    private fun setSecurityContext(username: String, request: HttpServletRequest, response: HttpServletResponse) {
        val auth = UsernamePasswordAuthenticationToken.authenticated(
            username, null, listOf(SimpleGrantedAuthority("ROLE_ADMIN"))
        )
        val context = SecurityContextHolder.createEmptyContext()
        context.authentication = auth
        SecurityContextHolder.setContext(context)
        securityContextRepository.saveContext(context, request, response)
    }

    companion object {
        const val SESSION_USER = "ADMIN_USER"
        private const val SESSION_REG_REQUEST = "WEBAUTHN_REG_REQUEST"
        private const val SESSION_AUTH_REQUEST = "WEBAUTHN_AUTH_REQUEST"
    }

    // --- Session check ---

    @GetMapping("/me")
    fun me(session: HttpSession): ResponseEntity<Map<String, Any>> {
        val user = session.getAttribute(SESSION_USER) as? String
            ?: return ResponseEntity.status(401).body(mapOf("authenticated" to false))
        val hasPasskeys = webAuthnService.hasPasskeys(user)
        return ResponseEntity.ok(mapOf(
            "authenticated" to true,
            "username" to user,
            "hasPasskeys" to hasPasskeys
        ))
    }

    // --- Password login (bootstrap) ---

    @PostMapping("/login")
    fun passwordLogin(
        @RequestBody request: PasswordLoginRequest,
        session: HttpSession,
        httpRequest: HttpServletRequest,
        httpResponse: HttpServletResponse
    ): ResponseEntity<Map<String, Any>> {
        if (adminPassword.isBlank()) {
            log.warn("Password login attempted but ADMIN_PASSWORD is not set")
            return ResponseEntity.status(403).body(mapOf("error" to "Password login disabled"))
        }

        if (!MessageDigest.isEqual(
                request.password.toByteArray(),
                adminPassword.toByteArray()
            )) {
            log.warn("Failed password login attempt")
            return ResponseEntity.status(401).body(mapOf("error" to "Invalid password"))
        }

        session.setAttribute(SESSION_USER, adminUsername)
        session.maxInactiveInterval = 86400 // 24h
        setSecurityContext(adminUsername, httpRequest, httpResponse)
        log.info("Admin logged in via password")

        val hasPasskeys = webAuthnService.hasPasskeys(adminUsername)
        return ResponseEntity.ok(mapOf(
            "authenticated" to true,
            "username" to adminUsername,
            "hasPasskeys" to hasPasskeys
        ))
    }

    // --- Passkey registration ---

    @PostMapping("/passkey/register/options")
    fun registerOptions(session: HttpSession): ResponseEntity<Any> {
        val user = session.getAttribute(SESSION_USER) as? String
            ?: return ResponseEntity.status(401).body(mapOf("error" to "Not authenticated"))

        val userIdentity = UserIdentity.builder()
            .name(user)
            .displayName(user)
            .id(WebAuthnByteArray(user.toByteArray(Charsets.UTF_8)))
            .build()

        val options = webAuthnService.relyingParty.startRegistration(
            StartRegistrationOptions.builder()
                .user(userIdentity)
                .authenticatorSelection(AuthenticatorSelectionCriteria.builder()
                    .residentKey(ResidentKeyRequirement.PREFERRED)
                    .userVerification(UserVerificationRequirement.PREFERRED)
                    .build())
                .build()
        )

        session.setAttribute(SESSION_REG_REQUEST, options.toJson())
        return ResponseEntity.ok(objectMapper.readTree(options.toCredentialsCreateJson()))
    }

    @PostMapping("/passkey/register")
    fun registerComplete(
        @RequestBody request: PasskeyRegisterCompleteRequest,
        session: HttpSession
    ): ResponseEntity<Map<String, Any>> {
        val user = session.getAttribute(SESSION_USER) as? String
            ?: return ResponseEntity.status(401).body(mapOf("error" to "Not authenticated"))

        val requestJson = session.getAttribute(SESSION_REG_REQUEST) as? String
            ?: return ResponseEntity.badRequest().body(mapOf("error" to "No registration in progress"))

        try {
            val credentialJson = objectMapper.writeValueAsString(request.credential)
            val pkc = PublicKeyCredential.parseRegistrationResponseJson(credentialJson)

            val options = PublicKeyCredentialCreationOptions.fromJson(requestJson)

            val result = webAuthnService.relyingParty.finishRegistration(
                FinishRegistrationOptions.builder()
                    .request(options)
                    .response(pkc)
                    .build()
            )

            val transports = pkc.response.transports.toSet()
            webAuthnService.saveCredential(
                credentialId = result.keyId.id,
                publicKeyCose = result.publicKeyCose,
                signatureCount = result.signatureCount,
                userHandle = user,
                label = request.label ?: "Passkey",
                transports = transports,
                discoverable = result.isDiscoverable.orElse(false)
            )

            session.removeAttribute(SESSION_REG_REQUEST)
            log.info("Passkey registered for user={}", user)
            return ResponseEntity.ok(mapOf("success" to true))
        } catch (e: Exception) {
            log.error("Passkey registration failed", e)
            return ResponseEntity.badRequest().body(mapOf("error" to (e.message ?: "Registration failed")))
        }
    }

    // --- Passkey authentication ---

    @PostMapping("/passkey/login/options")
    fun loginOptions(session: HttpSession): ResponseEntity<Any> {
        val options = webAuthnService.relyingParty.startAssertion(
            StartAssertionOptions.builder()
                .userVerification(UserVerificationRequirement.PREFERRED)
                .build()
        )

        session.setAttribute(SESSION_AUTH_REQUEST, options.toJson())
        return ResponseEntity.ok(objectMapper.readTree(options.toCredentialsGetJson()))
    }

    @PostMapping("/passkey/login")
    fun loginComplete(
        @RequestBody request: PasskeyLoginCompleteRequest,
        session: HttpSession,
        httpRequest: HttpServletRequest,
        httpResponse: HttpServletResponse
    ): ResponseEntity<Map<String, Any>> {
        val requestJson = session.getAttribute(SESSION_AUTH_REQUEST) as? String
            ?: return ResponseEntity.badRequest().body(mapOf("error" to "No authentication in progress"))

        try {
            val credentialJson = objectMapper.writeValueAsString(request.credential)
            val pkc = PublicKeyCredential.parseAssertionResponseJson(credentialJson)

            val assertionRequest = com.yubico.webauthn.AssertionRequest.fromJson(requestJson)

            val result = webAuthnService.relyingParty.finishAssertion(
                FinishAssertionOptions.builder()
                    .request(assertionRequest)
                    .response(pkc)
                    .build()
            )

            if (result.isSuccess) {
                val username = result.username
                webAuthnService.updateSignatureCount(result.credentialId, result.signatureCount)
                session.setAttribute(SESSION_USER, username)
                session.maxInactiveInterval = 86400
                setSecurityContext(username, httpRequest, httpResponse)
                session.removeAttribute(SESSION_AUTH_REQUEST)
                log.info("Admin logged in via passkey: user={}", username)
                return ResponseEntity.ok(mapOf(
                    "authenticated" to true,
                    "username" to username,
                    "hasPasskeys" to true
                ))
            } else {
                return ResponseEntity.status(401).body(mapOf("error" to "Authentication failed"))
            }
        } catch (e: Exception) {
            log.error("Passkey authentication failed", e)
            return ResponseEntity.status(401).body(mapOf("error" to (e.message ?: "Authentication failed")))
        }
    }

    // --- Passkey management ---

    @GetMapping("/passkeys")
    fun listPasskeys(session: HttpSession): ResponseEntity<Any> {
        val user = session.getAttribute(SESSION_USER) as? String
            ?: return ResponseEntity.status(401).body(mapOf("error" to "Not authenticated"))

        val credentials = webAuthnService.getCredentialsForUser(user).map { cred ->
            mapOf(
                "credentialId" to cred.credentialId,
                "label" to cred.label,
                "createdAt" to cred.createdAt.toString(),
                "transports" to cred.transports
            )
        }
        return ResponseEntity.ok(credentials)
    }

    @DeleteMapping("/passkeys/{credentialId}")
    fun deletePasskey(
        @PathVariable credentialId: String,
        session: HttpSession
    ): ResponseEntity<Map<String, Any>> {
        val user = session.getAttribute(SESSION_USER) as? String
            ?: return ResponseEntity.status(401).body(mapOf("error" to "Not authenticated"))

        // Verify the credential belongs to this user
        val credentials = webAuthnService.getCredentialsForUser(user)
        if (credentials.none { it.credentialId == credentialId }) {
            return ResponseEntity.status(403).body(mapOf("error" to "Not your credential"))
        }

        webAuthnService.deleteCredential(credentialId)
        return ResponseEntity.ok(mapOf("success" to true))
    }

    // --- Logout ---

    @PostMapping("/logout")
    fun logout(session: HttpSession): ResponseEntity<Map<String, Any>> {
        session.invalidate()
        SecurityContextHolder.clearContext()
        log.info("Admin logged out")
        return ResponseEntity.ok(mapOf("success" to true))
    }

    // --- Status: are passkeys available for login? ---

    @GetMapping("/status")
    fun status(): ResponseEntity<Map<String, Any>> {
        val hasPasskeys = webAuthnService.hasPasskeys(adminUsername)
        val hasPassword = adminPassword.isNotBlank()
        return ResponseEntity.ok(mapOf(
            "hasPasskeys" to hasPasskeys,
            "hasPassword" to hasPassword
        ))
    }
}
