package br.puc_rio.tecgraf.challenge.controller;

import java.nio.charset.StandardCharsets;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;

import br.puc_rio.tecgraf.challenge.dto.ProcessPaymentRequest;
import br.puc_rio.tecgraf.challenge.dto.ProcessPaymentResponse;
import br.puc_rio.tecgraf.challenge.service.PaymentService;
import br.puc_rio.tecgraf.challenge.dto.PaymentHistoryResponse;
import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;
import br.puc_rio.tecgraf.challenge.dto.PaymentExportResponse;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

        private final PaymentService paymentService;

        public PaymentController(PaymentService paymentService) {
                this.paymentService = paymentService;
        }

        @PostMapping("/process")
        public ResponseEntity<ProcessPaymentResponse> processPayments(
                        @RequestBody ProcessPaymentRequest request) {

                if (request == null || request.referenceDate() == null) {
                        throw new DomainValidationException(
                                        "salary.referenceDate.required");
                }

                Date referenceDate = request.referenceDate() == null
                                ? null
                                : Date.from(request.referenceDate()
                                                .atStartOfDay(ZoneId.systemDefault())
                                                .toInstant());

                int processedEmployees = paymentService.processPayments(referenceDate);

                YearMonth payrollMonth = YearMonth
                                .from(request.referenceDate())
                                .minusMonths(1);

                ProcessPaymentResponse response = new ProcessPaymentResponse(
                                processedEmployees,
                                (short) payrollMonth.getMonthValue(),
                                (short) payrollMonth.getYear());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        @GetMapping("/{cpf}/history")
        public ResponseEntity<List<PaymentHistoryResponse>> findPaymentHistory(
                        @PathVariable String cpf) {

                List<PaymentHistoryResponse> history = paymentService.findPaymentHistory(cpf);

                return ResponseEntity.ok(history);
        }

        @GetMapping("/summary")
        public ResponseEntity<List<PaymentExportResponse>> findPaymentsSummary(
                        @RequestParam Short month,
                        @RequestParam Short year) {

                List<PaymentExportResponse> payments = paymentService.findPaymentsForExport(month, year);

                return ResponseEntity.ok(payments);
        }

        @GetMapping("/export")
        public ResponseEntity<byte[]> exportPayments(
                        @RequestParam Short month,
                        @RequestParam Short year) {

                byte[] csv = paymentService.exportPaymentsCsv(month, year);

                String filename = String.format(
                                "payments-%04d-%02d.csv",
                                year,
                                month);

                HttpHeaders headers = new HttpHeaders();

                headers.setContentType(
                                MediaType.parseMediaType("text/csv; charset=UTF-8"));

                headers.setContentDisposition(
                                ContentDisposition.attachment()
                                                .filename(filename, StandardCharsets.UTF_8)
                                                .build());

                return ResponseEntity.ok()
                                .headers(headers)
                                .body(csv);
        }

}
