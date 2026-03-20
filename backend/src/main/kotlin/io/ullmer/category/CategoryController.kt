package io.ullmer.category

import org.slf4j.LoggerFactory
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/categories")
class CategoryController(private val categoryService: CategoryService) {
    private val log = LoggerFactory.getLogger(javaClass)

    @GetMapping
    fun getAll(): List<Category> {
        val categories = categoryService.findAll()
        log.debug("GET /categories returned {} categories", categories.size)
        return categories
    }

    @GetMapping("/{slug}")
    fun getBySlug(@PathVariable slug: String): ResponseEntity<Category> {
        val category = categoryService.findBySlug(slug)
        if (category == null) {
            log.debug("Category not found: slug={}", slug)
            return ResponseEntity.notFound().build()
        }
        return ResponseEntity.ok(category)
    }
}
