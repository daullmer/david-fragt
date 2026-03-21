package io.ullmer.admin

import io.ullmer.category.Category
import io.ullmer.category.CategoryService
import io.ullmer.question.Question
import io.ullmer.question.QuestionService
import org.slf4j.LoggerFactory
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

data class ReviewRequest(val approved: Boolean, val note: String? = null)
data class ExportData(val questions: List<Question>, val categories: List<Category>)
data class ImportData(val questions: List<Question>?, val categories: List<Category>?)

@RestController
@RequestMapping("/api/admin")
class AdminController(
    private val questionService: QuestionService,
    private val categoryService: CategoryService
) {
    private val log = LoggerFactory.getLogger(javaClass)

    // --- Questions ---

    @GetMapping("/questions")
    fun getAllQuestions(): List<Question> {
        val questions = questionService.findAll()
        log.debug("Admin: GET /questions returned {} questions", questions.size)
        return questions
    }

    @GetMapping("/questions/pending")
    fun getPendingQuestions(): List<Question> {
        val pending = questionService.findPending()
        log.debug("Admin: GET /questions/pending returned {} questions", pending.size)
        return pending
    }

    @GetMapping("/questions/{id}")
    fun getQuestion(@PathVariable id: String): ResponseEntity<Question> {
        val question = questionService.findById(id)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(question)
    }

    @PostMapping("/questions")
    fun createQuestion(@RequestBody question: Question): ResponseEntity<Question> {
        log.info("Admin: Creating question: {}", question.text.take(50))
        val created = questionService.create(question)
        return ResponseEntity.status(201).body(created)
    }

    @PutMapping("/questions/{id}")
    fun updateQuestion(
        @PathVariable id: String,
        @RequestBody question: Question
    ): ResponseEntity<Question> {
        log.info("Admin: Updating question id={}", id)
        val updated = questionService.update(id, question)
        return ResponseEntity.ok(updated)
    }

    @DeleteMapping("/questions/{id}")
    fun deleteQuestion(@PathVariable id: String): ResponseEntity<Void> {
        log.info("Admin: Deleting question id={}", id)
        questionService.delete(id)
        return ResponseEntity.noContent().build()
    }

    @PutMapping("/questions/{id}/review")
    fun reviewQuestion(
        @PathVariable id: String,
        @RequestBody request: ReviewRequest
    ): ResponseEntity<Question> {
        log.info("Admin: Reviewing question id={} approved={}", id, request.approved)
        val reviewed = questionService.review(id, request.approved, request.note)
        return ResponseEntity.ok(reviewed)
    }

    // --- Categories ---

    @GetMapping("/categories")
    fun getAllCategories(): List<Category> = categoryService.findAll()

    @PostMapping("/categories")
    fun createCategory(@RequestBody category: Category): ResponseEntity<Category> {
        log.info("Admin: Creating category: {}", category.name)
        val created = categoryService.create(category)
        return ResponseEntity.status(201).body(created)
    }

    @PutMapping("/categories/{id}")
    fun updateCategory(
        @PathVariable id: String,
        @RequestBody category: Category
    ): ResponseEntity<Category> {
        log.info("Admin: Updating category id={}", id)
        val updated = categoryService.update(id, category)
        return ResponseEntity.ok(updated)
    }

    @DeleteMapping("/categories/{id}")
    fun deleteCategory(@PathVariable id: String): ResponseEntity<Void> {
        log.info("Admin: Deleting category id={}", id)
        categoryService.delete(id)
        return ResponseEntity.noContent().build()
    }

    // --- Export / Import / Reset ---

    @GetMapping("/export")
    fun exportData(): ResponseEntity<ExportData> {
        val data = ExportData(
            questions = questionService.findAll(),
            categories = categoryService.findAll()
        )
        log.info("Admin: Exported {} questions, {} categories", data.questions.size, data.categories.size)
        return ResponseEntity.ok(data)
    }

    @PostMapping("/import")
    fun importData(@RequestBody data: ImportData): ResponseEntity<Map<String, Any>> {
        var questionsImported = 0
        var categoriesImported = 0

        data.categories?.forEach { cat ->
            categoryService.create(cat)
            categoriesImported++
        }
        data.questions?.forEach { q ->
            questionService.create(q)
            questionsImported++
        }

        log.info("Admin: Imported {} categories, {} questions", categoriesImported, questionsImported)
        return ResponseEntity.ok(mapOf(
            "categoriesImported" to categoriesImported,
            "questionsImported" to questionsImported
        ))
    }

    @PostMapping("/reset")
    fun resetDatabase(): ResponseEntity<Map<String, Any>> {
        val questionCount = questionService.findAll().size
        val categoryCount = categoryService.findAll().size
        questionService.deleteAll()
        categoryService.deleteAll()
        log.warn("Admin: Database reset! Deleted {} questions, {} categories", questionCount, categoryCount)
        return ResponseEntity.ok(mapOf(
            "questionsDeleted" to questionCount,
            "categoriesDeleted" to categoryCount
        ))
    }
}
