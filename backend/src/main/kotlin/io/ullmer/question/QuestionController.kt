package io.ullmer.question

import io.ullmer.category.CategoryService
import io.ullmer.user.User
import io.ullmer.user.VoteDirection
import org.slf4j.LoggerFactory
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
    private val log = LoggerFactory.getLogger(javaClass)

    @GetMapping("/random")
    fun getRandom(@RequestParam(required = false) category: String?): ResponseEntity<Question> {
        log.debug("GET /random category={}", category)
        val categoryId = if (category != null) {
            categoryService.findBySlug(category)?.id ?: run {
                log.warn("Category slug not found: {}", category)
                return ResponseEntity.notFound().build()
            }
        } else null

        val question = questionService.findRandom(categoryId) ?: run {
            log.debug("No random question found for categoryId={}", categoryId)
            return ResponseEntity.notFound().build()
        }
        return ResponseEntity.ok(question)
    }

    @GetMapping("/{id}")
    fun getById(@PathVariable id: String): ResponseEntity<Question> {
        val question = questionService.findById(id)
        if (question == null) {
            log.debug("Question not found: id={}", id)
            return ResponseEntity.notFound().build()
        }
        if (question.status != QuestionStatus.PUBLISHED) {
            log.debug("Question id={} not published (status={})", id, question.status)
            return ResponseEntity.notFound().build()
        }
        return ResponseEntity.ok(question)
    }

    @GetMapping("/daily")
    fun getDaily(): ResponseEntity<Question> {
        val question = questionService.findDaily()
        if (question == null) {
            log.debug("No daily question for today")
            return ResponseEntity.notFound().build()
        }
        return ResponseEntity.ok(question)
    }

    @PostMapping("/{id}/vote")
    fun vote(
        @PathVariable id: String,
        @RequestBody request: VoteRequest,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Question> {
        log.info("Vote {} on questionId={} by userId={}", request.direction, id, user.id)
        val updated = questionService.vote(id, user, request.direction)
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{id}/favorite")
    fun toggleFavorite(
        @PathVariable id: String,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Map<String, Boolean>> {
        log.info("Toggle favorite questionId={} by userId={}", id, user.id)
        val isFavorite = questionService.toggleFavorite(id, user)
        return ResponseEntity.ok(mapOf("favorite" to isFavorite))
    }

    @PostMapping("/submit")
    fun submit(
        @RequestBody request: SubmitRequest,
        @AuthenticationPrincipal user: User
    ): ResponseEntity<Question> {
        log.info("Question submitted by userId={} categoryId={}", user.id, request.categoryId)
        val question = questionService.submit(request.text, request.categoryId, user.id!!)
        return ResponseEntity.status(201).body(question)
    }

    @GetMapping("/mine")
    fun getMine(@AuthenticationPrincipal user: User): ResponseEntity<List<Question>> {
        log.debug("GET /mine for userId={}", user.id)
        return ResponseEntity.ok(questionService.findBySubmittedBy(user.id!!))
    }
}
