package com.unitec.sales_service.repositories.invoice;

import com.unitec.sales_service.entities.external.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    // ✅ Query simple - Hibernate solo carga los campos mapeados
    @Query("SELECT i FROM Invoice i WHERE i.createdAt > :since")
    List<Invoice> findPaidInvoicesSince(LocalDateTime since);
}
