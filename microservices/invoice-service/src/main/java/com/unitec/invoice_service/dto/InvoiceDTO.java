package com.unitec.invoice_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.List;

@Data
public class InvoiceDTO {
    
    @Size(max = 100, message = "El nombre del cliente no puede exceder 100 caracteres")
    private String customerName;

    @Size(max = 20, message = "El documento no puede exceder 20 caracteres")
    private String customerDocument;

    @NotEmpty(message = "Debe incluir al menos un item")
    @Valid
    private List<InvoiceItemDTO> items;
}
