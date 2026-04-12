package io.ullmer.config

import org.springframework.boot.web.servlet.error.ErrorController
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import jakarta.servlet.RequestDispatcher
import jakarta.servlet.http.HttpServletRequest

@RestController
class GlobalErrorController : ErrorController {

    @RequestMapping("/error")
    fun handleError(request: HttpServletRequest): ResponseEntity<Map<String, Any>> {
        val status = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE)
            ?.toString()?.toIntOrNull()
            ?: HttpStatus.INTERNAL_SERVER_ERROR.value()

        val message = when (status) {
            404 -> "Not found"
            403 -> "Forbidden"
            401 -> "Unauthorized"
            else -> "An error occurred"
        }

        return ResponseEntity
            .status(status)
            .body(mapOf("status" to status, "error" to message))
    }
}
