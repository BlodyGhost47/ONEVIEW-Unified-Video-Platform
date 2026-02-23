package com.oneview.config;

import com.oneview.Dto.GeneralResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import java.sql.SQLException;

@ControllerAdvice
public class ExceptionHandlerConfig {
    @ExceptionHandler(SQLException.class)
    public ResponseEntity<?> ServiceException(SQLException e){
        return ResponseEntity.badRequest().body(new GeneralResponse(e.getMessage()));
    }
    
    // UPDATED: Now uses OneviewException
    @ExceptionHandler(OneviewException.class)
    public ResponseEntity<?> ServiceException(OneviewException e){
        return ResponseEntity.badRequest().body(new GeneralResponse(e.getMessage()));
    }
}