package io.ullmer.auth

import com.yubico.webauthn.CredentialRepository
import com.yubico.webauthn.RegisteredCredential
import com.yubico.webauthn.RelyingParty
import com.yubico.webauthn.data.AuthenticatorSelectionCriteria
import com.yubico.webauthn.data.AuthenticatorTransport
import com.yubico.webauthn.data.PublicKeyCredentialDescriptor
import com.yubico.webauthn.data.RelyingPartyIdentity
import com.yubico.webauthn.data.ByteArray as WebAuthnByteArray
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.util.*

@Service
class WebAuthnService(
    private val credentialRepo: WebAuthnCredentialRepository,
    @Value("\${app.webauthn.rp-id}") private val rpId: String,
    @Value("\${app.webauthn.rp-name}") private val rpName: String,
    @Value("\${app.webauthn.origin}") private val origin: String
) : CredentialRepository {

    private val log = LoggerFactory.getLogger(javaClass)

    val relyingParty: RelyingParty by lazy {
        RelyingParty.builder()
            .identity(RelyingPartyIdentity.builder().id(rpId).name(rpName).build())
            .credentialRepository(this)
            .origins(setOf(origin))
            .build()
    }

    // --- CredentialRepository implementation ---

    override fun getCredentialIdsForUsername(username: String): Set<PublicKeyCredentialDescriptor> {
        return credentialRepo.findByUserHandle(username).map { cred ->
            PublicKeyCredentialDescriptor.builder()
                .id(WebAuthnByteArray.fromBase64Url(cred.credentialId))
                .transports(cred.transports.mapNotNull { parseTransport(it) }.toSet())
                .build()
        }.toSet()
    }

    override fun getUserHandleForUsername(username: String): Optional<WebAuthnByteArray> {
        val creds = credentialRepo.findByUserHandle(username)
        return if (creds.isNotEmpty()) {
            Optional.of(WebAuthnByteArray(username.toByteArray(Charsets.UTF_8)))
        } else {
            Optional.empty()
        }
    }

    override fun getUsernameForUserHandle(userHandle: WebAuthnByteArray): Optional<String> {
        val username = String(userHandle.bytes, Charsets.UTF_8)
        val creds = credentialRepo.findByUserHandle(username)
        return if (creds.isNotEmpty()) Optional.of(username) else Optional.empty()
    }

    override fun lookup(credentialId: WebAuthnByteArray, userHandle: WebAuthnByteArray): Optional<RegisteredCredential> {
        val credIdBase64 = credentialId.base64Url
        val cred = credentialRepo.findByCredentialId(credIdBase64) ?: return Optional.empty()
        return Optional.of(toRegisteredCredential(cred))
    }

    override fun lookupAll(credentialId: WebAuthnByteArray): Set<RegisteredCredential> {
        val credIdBase64 = credentialId.base64Url
        val cred = credentialRepo.findByCredentialId(credIdBase64) ?: return emptySet()
        return setOf(toRegisteredCredential(cred))
    }

    // --- Credential management ---

    fun saveCredential(
        credentialId: WebAuthnByteArray,
        publicKeyCose: WebAuthnByteArray,
        signatureCount: Long,
        userHandle: String,
        label: String,
        transports: Set<AuthenticatorTransport>,
        discoverable: Boolean
    ) {
        val credential = WebAuthnCredential(
            credentialId = credentialId.base64Url,
            publicKeyCose = publicKeyCose.base64Url,
            signatureCount = signatureCount,
            userHandle = userHandle,
            label = label,
            transports = transports.map { it.id },
            discoverable = discoverable
        )
        credentialRepo.save(credential)
        log.info("Saved WebAuthn credential for user={} label={}", userHandle, label)
    }

    fun updateSignatureCount(credentialId: WebAuthnByteArray, newCount: Long) {
        val credIdBase64 = credentialId.base64Url
        val cred = credentialRepo.findByCredentialId(credIdBase64) ?: return
        credentialRepo.save(cred.copy(signatureCount = newCount))
    }

    fun getCredentialsForUser(username: String): List<WebAuthnCredential> {
        return credentialRepo.findByUserHandle(username)
    }

    fun deleteCredential(credentialId: String) {
        credentialRepo.deleteByCredentialId(credentialId)
        log.info("Deleted WebAuthn credential: {}", credentialId)
    }

    fun hasPasskeys(username: String): Boolean {
        return credentialRepo.countByUserHandle(username) > 0
    }

    // --- Helpers ---

    private fun toRegisteredCredential(cred: WebAuthnCredential): RegisteredCredential {
        return RegisteredCredential.builder()
            .credentialId(WebAuthnByteArray.fromBase64Url(cred.credentialId))
            .userHandle(WebAuthnByteArray(cred.userHandle.toByteArray(Charsets.UTF_8)))
            .publicKeyCose(WebAuthnByteArray.fromBase64Url(cred.publicKeyCose))
            .signatureCount(cred.signatureCount)
            .build()
    }

    private fun parseTransport(t: String): AuthenticatorTransport? {
        return try {
            AuthenticatorTransport.of(t)
        } catch (_: Exception) {
            null
        }
    }
}
