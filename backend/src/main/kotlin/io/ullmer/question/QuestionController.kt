package io.ullmer.question

import io.ullmer.category.CategoryService
import io.ullmer.user.VoteDirection
import org.slf4j.LoggerFactory
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

data class VoteRequest(val direction: VoteDirection)
data class SubmitRequest(val text: String, val categoryId: String, val faq: String? = null)

@RestController
@RequestMapping("/api/questions")
class QuestionController(
    private val questionService: QuestionService,
    private val categoryService: CategoryService
) {
    private val log = LoggerFactory.getLogger(javaClass)

    @GetMapping("")
    fun getAll(): ResponseEntity<List<Question>> {
        log.debug("GET /api/questions")
        return ResponseEntity.ok(questionService.findAllPublished())
    }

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
        @RequestBody request: VoteRequest
    ): ResponseEntity<Question> {
        log.info("Vote {} on questionId={}", request.direction, id)
        val updated = questionService.vote(id, request.direction)
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/submit")
    fun submit(@RequestBody request: SubmitRequest): ResponseEntity<Question> {
        log.info("Question submitted for categoryId={}", request.categoryId)
        val question = questionService.submit(request.text, request.categoryId, request.faq)
        return ResponseEntity.status(201).body(question)
    }
}
