package io.ullmer.category

import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service

@Service
class CategoryService(private val categoryRepository: CategoryRepository) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun findAll(): List<Category> = categoryRepository.findAllByOrderBySortOrderAsc()

    fun findBySlug(slug: String): Category? = categoryRepository.findBySlug(slug)

    fun findById(id: String): Category? = categoryRepository.findById(id).orElse(null)

    fun create(category: Category): Category {
        val saved = categoryRepository.save(category)
        log.info("Category created: id={} name={}", saved.id, saved.name)
        return saved
    }

    fun update(id: String, update: Category): Category {
        val existing = categoryRepository.findById(id)
            .orElseThrow { NoSuchElementException("Category not found: $id") }
        val saved = categoryRepository.save(
            existing.copy(
                name = update.name,
                slug = update.slug,
                description = update.description,
                icon = update.icon,
                sortOrder = update.sortOrder
            )
        )
        log.info("Category updated: id={} name={}", saved.id, saved.name)
        return saved
    }

    fun delete(id: String) {
        log.info("Category deleted: id={}", id)
        categoryRepository.deleteById(id)
    }

    fun deleteAll() {
        categoryRepository.deleteAll()
        log.info("All categories deleted")
    }
}
