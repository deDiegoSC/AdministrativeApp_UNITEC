package com.unitec.invoice_service.services;

import com.unitec.invoice_service.client.ProductServiceClient;
import com.unitec.invoice_service.dto.*;
import com.unitec.invoice_service.entities.*;
import com.unitec.invoice_service.repositories.InvoiceRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    @Autowired
    private InvoiceRepository repository;

    @Autowired
    private ProductServiceClient productServiceClient;

    @Override
    @Transactional
    public InvoiceResponseDTO create(InvoiceRequestDTO request) {
        Invoice invoice = Invoice.builder()
                .clientName(request.getClientName())
                .clientDni(request.getClientDni())
                .build();

        List<InvoiceItem> items = new ArrayList<>();
        double total = 0.0;

        for (InvoiceItemRequestDTO itemReq : request.getItems()) {
            InvoiceItem item = buildItemFromRequest(itemReq, invoice);
            total += item.getSubTotal();
            items.add(item);
        }

        invoice.setItems(items);
        invoice.setTotal(total);

        Invoice saved = repository.save(invoice);
        return convertToResponseDTO(saved);
    }

    private InvoiceItem buildItemFromRequest(
            InvoiceItemRequestDTO dto, Invoice invoice) {

        return switch (dto.getItemType()) {
            case PRODUCT -> buildProductItem(dto, invoice);
            case IMPRESSION -> buildImpressionItem(dto, invoice);
        };
    }

    private InvoiceItem buildProductItem(
            InvoiceItemRequestDTO dto, Invoice invoice) {

        if (dto.getProductId() == null) {
            throw new IllegalStateException(
                    "productId es requerido para ítems PRODUCT");
        }

        ProductClientDTO product =
                productServiceClient.findProductById(dto.getProductId());

        // VALIDACIÓN DE STOCK
        if (product.getStock() == null || product.getStock() < dto.getQuantity()) {
            throw new IllegalStateException(
                    String.format("Stock insuficiente para el producto '%s'. " +
                                    "Disponible: %d, Solicitado: %d",
                            product.getName(),
                            product.getStock() != null ? product.getStock() : 0,
                            dto.getQuantity()));
        }

        // ACTUALIZAR STOCK (restar la cantidad - se envía negativo)
        productServiceClient.updateStock(dto.getProductId(), -dto.getQuantity());

        Double unitPrice = product.getPrice();
        Double subTotal = unitPrice * dto.getQuantity();

        return InvoiceItem.builder()
                .invoice(invoice)
                .itemType(ItemType.PRODUCT)
                .productId(product.getId())
                .description(product.getName())
                .quantity(dto.getQuantity())
                .unitPrice(unitPrice)
                .subTotal(subTotal)
                .build();
    }

    private InvoiceItem buildImpressionItem(
            InvoiceItemRequestDTO dto, Invoice invoice) {

        if (dto.getImpressionId() == null) {
            throw new IllegalStateException(
                    "impressionId es requerido para ítems IMPRESSION");
        }

        ImpressionClientDTO impression =
                productServiceClient.findImpressionById(dto.getImpressionId());

        if (Boolean.FALSE.equals(impression.getActive())) {
            throw new IllegalStateException(
                    "La impresión seleccionada no está activa");
        }

        if (dto.getImpressionColorType() == null) {
            throw new IllegalStateException(
                    "impressionColorType es requerido para impresiones");
        }

        Double unitPrice;
        Double customColorPrice = null;

        if (dto.getImpressionColorType() == ImpressionColorType.BLACK_WHITE) {
            unitPrice = impression.getPriceBlackWhite();
        } else { // COLOR
            if (dto.getCustomColorPrice() == null) {
                throw new IllegalStateException(
                        "Para impresiones a COLOR se debe enviar customColorPrice");
            }
            customColorPrice = dto.getCustomColorPrice();
            unitPrice = customColorPrice;
        }

        Double subTotal = unitPrice * dto.getQuantity();

        return InvoiceItem.builder()
                .invoice(invoice)
                .itemType(ItemType.IMPRESSION)
                .impressionId(impression.getId())
                .description("Impresión " + impression.getFormat()
                        + " x " + impression.getQuantity())
                .quantity(dto.getQuantity())
                .unitPrice(unitPrice)
                .subTotal(subTotal)
                .impressionColorType(dto.getImpressionColorType())
                .customColorPrice(customColorPrice)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public InvoiceResponseDTO findById(Long id) {
        Invoice invoice = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Boleta no encontrada con id: " + id));
        return convertToResponseDTO(invoice);
    }

    private InvoiceResponseDTO convertToResponseDTO(Invoice invoice) {
        List<InvoiceItemResponseDTO> items = invoice.getItems().stream()
                .map(item -> InvoiceItemResponseDTO.builder()
                        .id(item.getId())
                        .itemType(item.getItemType())
                        .productId(item.getProductId())
                        .impressionId(item.getImpressionId())
                        .description(item.getDescription())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subTotal(item.getSubTotal())
                        .impressionColorType(item.getImpressionColorType())
                        .customColorPrice(item.getCustomColorPrice())
                        .build())
                .toList();

        return InvoiceResponseDTO.builder()
                .id(invoice.getId())
                .clientName(invoice.getClientName())
                .clientDni(invoice.getClientDni())
                .createdAt(invoice.getCreatedAt())
                .total(invoice.getTotal())
                .items(items)
                .build();
    }
}
