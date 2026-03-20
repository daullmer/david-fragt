package io.ullmer.user

import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.util.Optional

class UserServiceTest {

    private val userRepository = mockk<UserRepository>()
    private val userService = UserService(userRepository)

    @Test
    fun `findById returns user when found`() {
        val user = User(id = "1", email = "test@example.com", name = "Test")
        every { userRepository.findById("1") } returns Optional.of(user)

        val result = userService.findById("1")
        assertNotNull(result)
        assertEquals("test@example.com", result!!.email)
    }

    @Test
    fun `findById returns null when not found`() {
        every { userRepository.findById("999") } returns Optional.empty()
        assertNull(userService.findById("999"))
    }

    @Test
    fun `findOrCreate returns existing user`() {
        val user = User(id = "1", email = "test@example.com", name = "Test")
        every { userRepository.findByEmail("test@example.com") } returns user

        val result = userService.findOrCreate("test@example.com", "Test")
        assertEquals("1", result.id)
        verify(exactly = 0) { userRepository.save(any()) }
    }

    @Test
    fun `findOrCreate creates new user when not found`() {
        every { userRepository.findByEmail("new@example.com") } returns null
        every { userRepository.save(any()) } answers { firstArg() }

        val result = userService.findOrCreate("new@example.com", "New User")
        assertEquals("new@example.com", result.email)
        assertEquals("New User", result.name)
        verify(exactly = 1) { userRepository.save(any()) }
    }
}
