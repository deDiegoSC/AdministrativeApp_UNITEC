package com.unitec.product_service.services;

import com.unitec.product_service.dto.ImpressionDTO;
import com.unitec.product_service.dto.ImpressionResponseDTO;
import com.unitec.product_service.dto.ImpressionUpdateDTO;
import com.unitec.product_service.entities.Impression;
import com.unitec.product_service.entities.PrintFormat;
import com.unitec.product_service.repositories.ImpressionRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ImpressionServiceImpl implements ImpressionService {

    @Autowired
    private ImpressionRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<ImpressionResponseDTO> findAll() {
        return repository.findAll().stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ImpressionResponseDTO findById(Long id) {
        Impression impression = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Impresión no encontrada con id: " + id));
        return convertToResponseDTO(impression);
    }

    @Override
    @Transactional
    public ImpressionResponseDTO save(ImpressionDTO impressionDTO) {
        if (repository.existsByFormatAndQuantity(impressionDTO.getFormat(), impressionDTO.getQuantity())) {
            throw new IllegalStateException(
                    "Ya existe una impresión con el formato " + impressionDTO.getFormat() +
                            " y cantidad " + impressionDTO.getQuantity());
        }

        Impression impression = Impression.builder()
                .format(impressionDTO.getFormat())
                .quantity(impressionDTO.getQuantity())
                .priceBlackWhite(impressionDTO.getPriceBlackWhite())
                .priceColor(impressionDTO.getPriceColor())
                .active(impressionDTO.getActive() != null ? impressionDTO.getActive() : true)
                .build();

        Impression savedImpression = repository.save(impression);
        return convertToResponseDTO(savedImpression);
    }

    @Override
    @Transactional
    public ImpressionResponseDTO update(Long id, ImpressionUpdateDTO impressionUpdateDTO) {
        Impression impression = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Impresión no encontrada con id: " + id));

        if (impressionUpdateDTO.getQuantity() != null) {
            impression.setQuantity(impressionUpdateDTO.getQuantity());
        }

        if (impressionUpdateDTO.getPriceBlackWhite() != null) {
            impression.setPriceBlackWhite(impressionUpdateDTO.getPriceBlackWhite());
        }

        if (impressionUpdateDTO.getPriceColor() != null) {
            impression.setPriceColor(impressionUpdateDTO.getPriceColor());
        }

        if (impressionUpdateDTO.getActive() != null) {
            impression.setActive(impressionUpdateDTO.getActive());
        }

        Impression updatedImpression = repository.save(impression);
        return convertToResponseDTO(updatedImpression);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!repository.existsById(id)) {
            throw new EntityNotFoundException("Impresión no encontrada con id: " + id);
        }
        repository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ImpressionResponseDTO> findByActive(Boolean active) {
        return repository.findByActive(active).stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ImpressionResponseDTO findByFormatAndQuantity(String format, Integer quantity) {
        Impression impression = repository.findByFormatAndQuantity(
                        PrintFormat.valueOf(format.toUpperCase()),
                        quantity)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Impresión no encontrada con formato: " + format + " y cantidad: " + quantity));
        return convertToResponseDTO(impression);
    }

    private ImpressionResponseDTO convertToResponseDTO(Impression impression) {
        return ImpressionResponseDTO.builder()
                .id(impression.getId())
                .format(impression.getFormat())
                .quantity(impression.getQuantity())
                .priceBlackWhite(impression.getPriceBlackWhite())
                .priceColor(impression.getPriceColor())
                .active(impression.getActive())
                .createdAt(impression.getCreatedAt())
                .build();
    }
}
