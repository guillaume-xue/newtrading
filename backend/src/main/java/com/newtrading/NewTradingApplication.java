package com.newtrading;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.web.config.EnableSpringDataWebSupport;

/**
 * Point d'entrée principal de l'application Spring Boot **NewTrading**.
 * <p>
 * Active l'autoconfiguration Spring Boot ainsi que la sérialisation stable des objets de pagination
 * Spring Data via DTO ({@link EnableSpringDataWebSupport.PageSerializationMode#VIA_DTO}).
 * </p>
 */
@SpringBootApplication
@EnableSpringDataWebSupport(pageSerializationMode = EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO)
public class NewTradingApplication {

    /**
     * Démarre le contexte applicatif et le serveur embarqué de l'application NewTrading.
     *
     * @param args arguments de ligne de commande transmis au lancement de la JVM
     */
    public static void main(String[] args) {
        SpringApplication.run(NewTradingApplication.class, args);
    }
}
