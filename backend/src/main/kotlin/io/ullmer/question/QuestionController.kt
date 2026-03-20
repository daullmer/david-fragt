package io.ullmer.question

import io.ullmer.category.CategoryService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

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
}
