package io.ullmer.auth

import org.springframework.data.mongodb.repository.MongoRepository

interface WebAuthnCredentialRepository : MongoRepository<WebAuthnCredential, String> {
    fun findByCredentialId(credentialId: String): WebAuthnCredential?
    fun findByUserHandle(userHandle: String): List<WebAuthnCredential>
    fun deleteByCredentialId(credentialId: String)
    fun countByUserHandle(userHandle: String): Long
}
