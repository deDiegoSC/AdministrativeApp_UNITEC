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

import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;

@Configuration
@EnableJpaRepositories(
        basePackages = "com.unitec.sales_service.repositories", // ✅ SalesRepository
        entityManagerFactoryRef = "salesEntityManagerFactory",
        transactionManagerRef = "salesTransactionManager",
        excludeFilters = @org.springframework.context.annotation.ComponentScan.Filter(
                type = org.springframework.context.annotation.FilterType.REGEX,
                pattern = "com\\.unitec\\.sales_service\\.repositories\\.(orders|invoice)\\..*"
        )
)
public class SalesDataSourceConfig {

    @Primary
    @Bean(name = "salesDataSource")
    @ConfigurationProperties(prefix = "spring.datasource.sales")
    public DataSource salesDataSource() {
        return DataSourceBuilder.create().build();
    }

    @Primary
    @Bean(name = "salesEntityManagerFactory")
    public LocalContainerEntityManagerFactoryBean salesEntityManagerFactory(
            EntityManagerFactoryBuilder builder,
            @Qualifier("salesDataSource") DataSource dataSource) {

        Map<String, Object> properties = new HashMap<>();
        properties.put("hibernate.hbm2ddl.auto", "update");
        properties.put("hibernate.dialect", "org.hibernate.dialect.MySQLDialect");

        return builder
                .dataSource(dataSource)
                .packages("com.unitec.sales_service.entities") // ✅ Sales.java
                .persistenceUnit("sales")
                .properties(properties)
                .build();
    }

    @Primary
    @Bean(name = "salesTransactionManager")
    public PlatformTransactionManager salesTransactionManager(
            @Qualifier("salesEntityManagerFactory") EntityManagerFactory entityManagerFactory) {
        return new JpaTransactionManager(entityManagerFactory);
    }
}
