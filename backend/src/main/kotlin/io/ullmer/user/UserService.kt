package io.ullmer.user

import org.springframework.stereotype.Service

@Service
class UserService(private val userRepository: UserRepository) {

    fun findById(id: String): User? = userRepository.findById(id).orElse(null)

    fun findByEmail(email: String): User? = userRepository.findByEmail(email)

    fun findOrCreate(email: String, name: String, avatarUrl: String? = null): User {
        return userRepository.findByEmail(email) ?: userRepository.save(
            User(email = email, name = name, avatarUrl = avatarUrl)
        )
    }

    fun save(user: User): User = userRepository.save(user)

    fun findAll(): List<User> = userRepository.findAll()
}
