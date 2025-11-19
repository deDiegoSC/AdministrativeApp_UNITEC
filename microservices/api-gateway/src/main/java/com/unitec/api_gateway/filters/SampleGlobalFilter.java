package com.unitec.api_gateway.filters;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.http.ResponseCookie;
import org.springframework.core.Ordered;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class SampleGlobalFilter implements GlobalFilter, Ordered {

    private final Logger logger = LoggerFactory.getLogger(SampleGlobalFilter.class);

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        logger.info("EJECUTANDO EL FILTRO ANTES DEL REQUEST (PRE)");

        exchange.getRequest().mutate().headers(h -> h.add("token", "oñoo"));

        return chain.filter(exchange).then(Mono.fromRunnable(() -> {
            logger.info("EJECUTANDO EL FILTRO DESPUÉS DEL REQUEST (POST)");

            String token = exchange.getRequest().getHeaders().getFirst("token");
            if (token != null) {
                logger.info("token: ", token);
                exchange.getResponse().getHeaders().add("token", token);
            }
            Optional.ofNullable(exchange.getRequest().getHeaders().getFirst("token"))
            .ifPresent(value -> {
                logger.info("token2: "+value);
                exchange.getResponse().getHeaders().add("token2", value);
            });

            exchange.getResponse().getCookies().add("color", ResponseCookie.from("color", "rojo").build());

        }));
    }

    @Override
    public int getOrder() {
        return 100;
    }
}