package br.com.urbanstore.loja.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.time.LocalDateTime;

/** O SQLite não tem tipo de data: guardamos como texto ISO (2026-11-24T10:30:00). */
@Converter(autoApply = true)
public class LocalDateTimeConverter implements AttributeConverter<LocalDateTime, String> {

    @Override
    public String convertToDatabaseColumn(LocalDateTime valor) {
        return valor == null ? null : valor.toString();
    }

    @Override
    public LocalDateTime convertToEntityAttribute(String texto) {
        return (texto == null || texto.isBlank()) ? null : LocalDateTime.parse(texto);
    }
}
