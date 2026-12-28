-- 예전 테스트가 "이미 있다"고 보고 찾는 회원, 상품, 이벤트, 장바구니
insert into member (email, pw, nickname, social)
select 'user' || (x - 1) || '@aaa.com', '-', 'USER' || (x - 1), false from system_range(1, 11);
insert into member_member_role_list (member_email, member_role_list) select email, 0 from member;

insert into product (pname, price, pdesc, del_flag, stock_number, cno, product_sell_status)
select '상품' || x, 1000, '설명', false, 100, 1, 'SELL' from system_range(1, 25);
insert into product_image_list (product_pno, file_name, ord) select pno, 'a.jpg', 0 from product;
insert into product_image_list (product_pno, file_name, ord) select pno, 'b.jpg', 1 from product;

insert into board_event (title, content, del_flag) select '이벤트' || x, '내용', false from system_range(1, 10);
insert into event_image_list (event_eno, file_name, ord) select eno, 'e.jpg', 0 from board_event;

insert into cart (member_owner) values ('user1@aaa.com');
insert into cart_item (product_pno, cart_cno, count) values (1, 1, 1);
