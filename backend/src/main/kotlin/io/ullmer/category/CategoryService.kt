package io.ullmer.category

import org.springframework.stereotype.Service

@Service
class CategoryService(private val categoryRepository: CategoryRepository) {

    fun findAll(): List<Category> = categoryRepository.findAllByOrderBySortOrderAsc()

    fun findBySlug(slug: String): Category? = categoryRepository.findBySlug(slug)

    fun findById(id: String): Category? = categoryRepository.findById(id).orElse(null)

    fun create(category: Category): Category = categoryRepository.save(category)

    fun update(id: String, update: Category): Category {
        val existing = categoryRepository.findById(id)
            .orElseThrow { NoSuchElementException("Category not found: $id") }
        return categoryRepository.save(
            existing.copy(
                name = update.name,
                slug = update.slug,
                description = update.description,
                icon = update.icon,
                sortOrder = update.sortOrder
            )
        )
    }

    fun delete(id: String) = categoryRepository.deleteById(id)
}
