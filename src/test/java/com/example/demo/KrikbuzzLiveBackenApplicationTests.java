package com.example.demo;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class KrikbuzzLiveBackenApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void healthGetIsPublic() throws Exception {
		mockMvc.perform(get("/api/health"))
				.andExpect(status().isOk());
	}

	@Test
	void otherHealthMethodsStillRequireAuthentication() throws Exception {
		mockMvc.perform(post("/api/health"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void websocketEndpointDoesNotRequireAuthentication() throws Exception {
		int responseStatus = mockMvc.perform(get("/ws"))
				.andReturn()
				.getResponse()
				.getStatus();

		assertNotEquals(401, responseStatus);
	}
}
