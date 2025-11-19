package com.unitec.product_service.services;

import com.unitec.product_service.entities.Product;
import com.unitec.product_service.repositories.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.env.Environment;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Test unitario para ProductServiceImpl.
 * @ExtendWith(MockitoExtension.class) inicializa Mockito,
 * permitiéndonos usar las anotaciones @Mock e @InjectMocks.
 */
@ExtendWith(MockitoExtension.class)
public class ProductServiceImplTest {

    // @Mock crea un simulacro (mock) de las dependencias.
    @Mock
    private ProductRepository repository;

    @Mock
    private Environment environment;

    /**
     * @InjectMocks crea una instancia real de ProductServiceImpl
     * e intenta inyectar los @Mocks (repository y environment)
     * en ella.
     */
    @InjectMocks
    private ProductServiceImpl productService;

    private Product product1;
    private Product product2;

    @BeforeEach
    void setUp() {
        // Configuramos los datos de prueba
        product1 = Product.builder()
                .id(1L)
                .name("Test Product 1")
                .price(10.0)
                .productC(LocalDate.now())
                .build();

        product2 = Product.builder()
                .id(2L)
                .name("Test Product 2")
                .price(20.0)
                .productC(LocalDate.now())
                .build();

        // El mock de 'environment' se quita de aquí para evitar
        // el error UnnecessaryStubbingException.
    }

    @Test
    void testFindAll() {
        // 1. Arrange (Definir comportamiento de mocks)
        List<Product> productList = Arrays.asList(product1, product2);
        when(repository.findAll()).thenReturn(productList);

        // Añadimos el mock de environment SOLO en este test
        when(environment.getProperty("local.server.port")).thenReturn("9090");

        // 2. Act (Ejecutar el método a probar)
        List<Product> result = productService.findAll();

        // 3. Assert (Verificar los resultados)
        assertNotNull(result);
        assertEquals(2, result.size());
        // Verificamos que la lógica de negocio (añadir el puerto) se ejecutó
        assertEquals(9090, result.get(0).getPort());
        assertEquals(9090, result.get(1).getPort());

        // Verificamos que el mock del repositorio fue llamado
        verify(repository, times(1)).findAll();
    }

    @Test
    void testFindById_Success() {
        // 1. Arrange
        when(repository.findById(1L)).thenReturn(Optional.of(product1));

        // Añadimos el mock de environment SOLO en este test
        when(environment.getProperty("local.server.port")).thenReturn("9090");

        // 2. Act
        Optional<Product> result = productService.findById(1L);

        // 3. Assert
        assertTrue(result.isPresent());
        assertEquals("Test Product 1", result.get().getName());
        // Verificamos que la lógica de negocio (añadir el puerto) se ejecutó
        assertEquals(9090, result.get().getPort());

        verify(repository, times(1)).findById(1L);
    }

    @Test
    void testFindById_NotFound() {
        // 1. Arrange
        when(repository.findById(99L)).thenReturn(Optional.empty());

        // 2. Act
        Optional<Product> result = productService.findById(99L);

        // 3. Assert
        assertFalse(result.isPresent());

        verify(repository, times(1)).findById(99L);
        // Verificamos que el mock de environment NUNCA fue llamado
        verify(environment, never()).getProperty(anyString());
    }

    @Test
    void testSave() {
        // 1. Arrange
        Product newProduct = Product.builder().name("New Product").price(50.0).build();
        Product savedProduct = Product.builder().id(3L).name("New Product").price(50.0).build();

        // "Cuando se llame a save() con CUALQUIER objeto Product, devuelve savedProduct"
        when(repository.save(any(Product.class))).thenReturn(savedProduct);

        // 2. Act
        Product result = productService.save(newProduct);

        // 3. Assert
        assertNotNull(result);
        assertEquals(3L, result.getId());
        assertEquals("New Product", result.getName());

        // Verificamos que el mock fue llamado con el objeto correcto (newProduct)
        verify(repository, times(1)).save(newProduct);
        // Verificamos que el mock de environment NUNCA fue llamado
        verify(environment, never()).getProperty(anyString());
    }

    @Test
    void testDeleteById() {
        // 1. Arrange
        Long idToDelete = 1L;
        // Para métodos void (sin retorno), podemos usar doNothing()
        doNothing().when(repository).deleteById(idToDelete);

        // 2. Act
        productService.deleteById(idToDelete);

        // 3. Assert
        // Verificamos que el método deleteById del repositorio fue llamado
        // exactamente una vez con el ID correcto.
        verify(repository, times(1)).deleteById(idToDelete);
        // Verificamos que el mock de environment NUNCA fue llamado
        verify(environment, never()).getProperty(anyString());
    }
}