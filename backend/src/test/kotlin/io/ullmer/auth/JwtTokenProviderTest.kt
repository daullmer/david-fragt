package io.ullmer.auth

import io.mockk.every
import io.mockk.mockk
import io.ullmer.user.User
import io.ullmer.user.UserRole
import io.ullmer.user.UserService
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test

class JwtTokenProviderTest {

    private val jwtTokenProvider = JwtTokenProvider(
        jwtSecret = "test-secret-that-is-at-least-32-characters-long",
        expirationMs = 86400000
    )

    private val user = User(id = "user1", email = "test@example.com", name = "Test", role = UserRole.USER)

    @Test
    fun `generateToken returns valid token`() {
        val token = jwtTokenProvider.generateToken(user)
        assertNotNull(token)
        assertTrue(token.isNotBlank())
    }

    @Test
    fun `getUserIdFromToken extracts correct userId`() {
        val token = jwtTokenProvider.generateToken(user)
        val userId = jwtTokenProvider.getUserIdFromToken(token)
        assertEquals("user1", userId)
    }

    @Test
    fun `validateToken returns true for valid token`() {
        val token = jwtTokenProvider.generateToken(user)
        assertTrue(jwtTokenProvider.validateToken(token))
    }

    @Test
    fun `validateToken returns false for invalid token`() {
        assertFalse(jwtTokenProvider.validateToken("invalid.token.here"))
    }

    @Test
    fun `getUserIdFromToken returns null for invalid token`() {
        assertNull(jwtTokenProvider.getUserIdFromToken("garbage"))
    }
}
