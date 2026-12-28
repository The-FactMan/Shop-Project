package com.belleange.mall.repository;


import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.belleange.mall.domain.Order;

import jakarta.persistence.LockModeType;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("select distinct o from Order o " +
            "join fetch o.orderItems oi " +
            "join fetch oi.product " +
            "where o.member.email = :email and (o.paid is null or o.paid = true) " +
            "order by o.orderDate desc, o.id desc"
    )
    List<Order> findOrders(@Param("email") String email, Pageable pageable);

    @Query("select count(o) from Order o " +
            "where o.member.email = :email and (o.paid is null or o.paid = true)"
    )
    Long countOrder(@Param("email") String email);

    // 승인이나 취소가 동시에 두 번 처리되지 않게 잠근다
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from Order o where o.paymentOrderId = :paymentOrderId")
    Optional<Order> findByPaymentOrderIdForUpdate(@Param("paymentOrderId") String paymentOrderId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from Order o where o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") Long id);
}
