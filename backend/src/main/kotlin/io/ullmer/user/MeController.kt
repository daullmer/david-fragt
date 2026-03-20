package io.ullmer.user

import io.ullmer.auth.UserDto
import io.ullmer.auth.toDto
import io.ullmer.question.Question
import io.ullmer.question.QuestionService
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/me")
class MeController(
    private val questionService: QuestionService
) {

    @GetMapping
    fun getMe(@AuthenticationPrincipal user: User): ResponseEntity<UserDto> {
        return ResponseEntity.ok(user.toDto())
    }

    @GetMapping("/favorites")
    fun getFavorites(@AuthenticationPrincipal user: User): ResponseEntity<List<Question>> {
        val questions = user.favorites.mapNotNull { questionService.findById(it) }
        return ResponseEntity.ok(questions)
    }
}
