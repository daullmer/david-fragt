package io.ullmer.auth

import org.springframework.data.annotation.Id
import org.springframework.data.mongodb.core.mapping.Document
import java.time.Instant

@Document(collection = "webauthn_credentials")
data class WebAuthnCredential(
    @Id val id: String? = null,
    val credentialId: String,       // Base64url-encoded credential ID
    val publicKeyCose: String,      // Base64url-encoded COSE public key
    val signatureCount: Long = 0,
    val userHandle: String,         // The admin username
    val label: String = "Passkey",  // User-friendly label
    val transports: List<String> = emptyList(),
    val discoverable: Boolean = true,
    val createdAt: Instant = Instant.now()
)
