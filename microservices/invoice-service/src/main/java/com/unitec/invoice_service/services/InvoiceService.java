package com.unitec.invoice_service.services;

import com.unitec.invoice_service.dto.InvoiceRequestDTO;
import com.unitec.invoice_service.dto.InvoiceResponseDTO;

public interface InvoiceService {
    InvoiceResponseDTO create(InvoiceRequestDTO request);
    InvoiceResponseDTO findById(Long id);
}
