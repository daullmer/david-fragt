package io.ullmer.user

import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service

@Service
class UserService(private val userRepository: UserRepository) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun findById(id: String): User? = userRepository.findById(id).orElse(null)

    fun findByEmail(email: String): User? = userRepository.findByEmail(email)

    fun findOrCreate(email: String, name: String, avatarUrl: String? = null): User {
        val existing = userRepository.findByEmail(email)
        if (existing != null) {
            log.debug("Existing user found: userId={} email={}", existing.id, email)
            return existing
        }
        val user = userRepository.save(User(email = email, name = name, avatarUrl = avatarUrl))
        log.info("New user created: userId={} email={}", user.id, email)
        return user
    }

    fun save(user: User): User = userRepository.save(user)

    fun findAll(): List<User> = userRepository.findAll()
}
