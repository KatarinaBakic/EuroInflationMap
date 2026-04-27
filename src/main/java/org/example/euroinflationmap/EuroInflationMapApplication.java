package org.example.euroinflationmap;

import com.bedatadriven.jackson.datatype.jts.JtsModule;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class EuroInflationMapApplication {

    public static void main(String[] args) {
        SpringApplication.run(EuroInflationMapApplication.class, args);
    }

}
