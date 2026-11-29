package br.com.cristiano.api.application.common;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

class ApiExceptionHandlerHttpStatusTest {
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new TestController())
            .setControllerAdvice(new ApiExceptionHandler()).build();

    @Test
    void metodoNaoPermitido() throws Exception {
        mvc.perform(get("/test"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("POST")));
    }

    @Test
    void tipoDeMidiaNaoSuportado() throws Exception {
        mvc.perform(post("/test").contentType(MediaType.TEXT_PLAIN).content("texto"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(header().string("Accept", containsString("application/json")));
    }

    @Test
    void jsonValido() throws Exception {
        mvc.perform(post("/test").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk());
    }

    @Test
    void excecaoGenerica() throws Exception {
        mvc.perform(get("/failure")).andExpect(status().isInternalServerError());
    }

    @RestController
    static class TestController {
        @PostMapping(path = "/test", consumes = MediaType.APPLICATION_JSON_VALUE)
        String post(@RequestBody java.util.Map<String, Object> body) {
            return "ok";
        }

        @GetMapping("/failure")
        String failure() {
            throw new IllegalStateException("falha");
        }
    }
}
