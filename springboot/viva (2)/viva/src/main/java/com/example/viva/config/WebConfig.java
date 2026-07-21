package com.example.viva.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // url eke agat . nathi ekk awoth eka allagena angular ekt ywnw
        registry.addViewController("/{path:[^\\.]*}")
                .setViewName("forward:/");
        registry.addViewController("/**/{path:[^\\.]*}")
                .setViewName("forward:/");
    }
}
