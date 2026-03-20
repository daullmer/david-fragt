package io.ullmer.question

import io.ullmer.category.CategoryService
import io.ullmer.user.User
import io.ullmer.user.VoteDirection
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.*

data class VoteRequest(val direction: VoteDirection)
data class SubmitRequest(val text: String, val categoryId: String)

@RestController
@RequestMapping("/api/questions")
class QuestionController(
    private val questionService: QuestionService,
    private val categoryService: CategoryService
) {

    @GetMapping("/random")
    fun getRandom(@RequestParam(required = false) category: String?): ResponseEntity<Question> {
        val categoryId = if (category != null) {
            categoryService.findBySlug(category)?.id ?: return ResponseEntity.notFound().build()
        } else null

        val question = questionService.findRandom(categoryId) ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(question)
    }

    @GetMapping("/{id}")
    fun getById(@PathVariable id: String): ResponseEntity<Question> {
        val question = questionService.findById(id) ?: return ResponseEntity.notFound().build()
        if (question.status != QuestionStatus.PUBLISHED) return ResponseEntity.notFound().build()
        return ResponseEntity.ok(question)
    }

    @GetMapping("/daily")
    fun getDaily(): ResponseEntity<Question> {
        val question = questionService.findDaily() ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(question)
    }

    @PostMapping("/{id}/vote")
    fun vote(
        @PathVariable id: String,
        @RequestBody request: VoteRequest,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Question> {
        val updated = questionService.vote(id, user, request.direction)
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{id}/favorite")
    fun toggleFavorite(
        @PathVariable id: String,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Map<String, Boolean>> {
        val isFavorite = questionService.toggleFavorite(id, user)
        return ResponseEntity.ok(mapOf("favorite" to isFavorite))
    }

    @PostMapping("/submit")
    fun submit(
        @RequestBody request: SubmitRequest,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Question> {
        val question = questionService.submit(request.text, request.categoryId, user.id!!)
        return ResponseEntity.status(201).body(question)
    }

    @GetMapping("/mine")
    fun getMine(@AuthenticationPrincipal user: User): ResponseEntity<List<Question>> {
        return ResponseEntity.ok(questionService.findBySubmittedBy(user.id!!))
    }
}
