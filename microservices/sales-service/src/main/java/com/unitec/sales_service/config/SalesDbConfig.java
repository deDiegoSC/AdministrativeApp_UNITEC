package com.unitec.sales_service.config;

import jakarta.persistence.EntityManagerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.boot.orm.jpa.EntityManagerFactoryBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;

@Configuration
@EnableTransactionManagement
@EnableJpaRepositories(
        basePackages = "com.unitec.sales_service.repositories.sales",
        entityManagerFactoryRef = "salesEntityManagerFactory",
        transactionManagerRef = "salesTransactionManager"
)
public class SalesDbConfig {

    @Primary
    @Bean(name = "salesDataSource")
    @ConfigurationProperties(prefix = "spring.datasource.sales")
    public DataSource dataSource() {
        return DataSourceBuilder.create().build();
    }

    @Primary
    @Bean(name = "salesEntityManagerFactory")
    public LocalContainerEntityManagerFactoryBean entityManagerFactory(
            EntityManagerFactoryBuilder builder,
            @Qualifier("salesDataSource") DataSource dataSource) {

        // --- INICIO DEL CAMBIO ---
        // Definimos manualmente las propiedades para forzar la creación de tablas
        Map<String, Object> properties = new HashMap<>();
        properties.put("hibernate.hbm2ddl.auto", "update"); // Esto crea la tabla si no existe
        properties.put("hibernate.dialect", "org.hibernate.dialect.MySQLDialect");
        // --- FIN DEL CAMBIO ---

        return builder
                .dataSource(dataSource)
                .packages("com.unitec.sales_service.entities")
                .persistenceUnit("sales")
                .properties(properties) // Inyectamos las propiedades aquí
                .build();
    }

    @Primary
    @Bean(name = "salesTransactionManager")
    public PlatformTransactionManager transactionManager(
            @Qualifier("salesEntityManagerFactory") EntityManagerFactory entityManagerFactory) {
        return new JpaTransactionManager(entityManagerFactory);
    }
}