package com.unitec.product_service.services;

import com.unitec.product_service.dto.ImpressionDTO;
import com.unitec.product_service.dto.ImpressionResponseDTO;
import com.unitec.product_service.dto.ImpressionUpdateDTO;
import java.util.List;

public interface ImpressionService {
    List<ImpressionResponseDTO> findAll();
    ImpressionResponseDTO findById(Long id);
    ImpressionResponseDTO save(ImpressionDTO impressionDTO);
    ImpressionResponseDTO update(Long id, ImpressionUpdateDTO impressionUpdateDTO);
    void deleteById(Long id);
    List<ImpressionResponseDTO> findByActive(Boolean active);
    ImpressionResponseDTO findByFormatAndQuantity(String format, Integer quantity);
}
