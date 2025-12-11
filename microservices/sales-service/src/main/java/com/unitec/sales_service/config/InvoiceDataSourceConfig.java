package com.unitec.sales_service.config;

import jakarta.persistence.EntityManagerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.boot.orm.jpa.EntityManagerFactoryBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.transaction.PlatformTransactionManager;

import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;

@Configuration
@EnableJpaRepositories(
        basePackages = "com.unitec.sales_service.repositories.invoice", // ✅ InvoiceRepository
        entityManagerFactoryRef = "invoiceEntityManagerFactory",
        transactionManagerRef = "invoiceTransactionManager"
)
public class InvoiceDataSourceConfig {

    @Bean(name = "invoiceDataSource")
    @ConfigurationProperties(prefix = "spring.datasource.invoice")
    public DataSource invoiceDataSource() {
        return DataSourceBuilder.create().build();
    }

    @Bean(name = "invoiceEntityManagerFactory")
    public LocalContainerEntityManagerFactoryBean invoiceEntityManagerFactory(
            EntityManagerFactoryBuilder builder,
            @Qualifier("invoiceDataSource") DataSource dataSource) {

        Map<String, Object> properties = new HashMap<>();
        properties.put("hibernate.hbm2ddl.auto", "none"); // ✅ IMPORTANTE: Solo lectura
        properties.put("hibernate.dialect", "org.hibernate.dialect.MySQLDialect");

        return builder
                .dataSource(dataSource)
                .packages("com.unitec.sales_service.entities.external") // ✅ Invoice.java
                .persistenceUnit("invoice")
                .properties(properties)
                .build();
    }

    @Bean(name = "invoiceTransactionManager")
    public PlatformTransactionManager invoiceTransactionManager(
            @Qualifier("invoiceEntityManagerFactory") EntityManagerFactory entityManagerFactory) {
        return new JpaTransactionManager(entityManagerFactory);
    }
}
