-- Datos de prueba para ControlLabs. Ejecutar DESPUÉS de bd.sql.
-- Los UUID son fijos para poder usarlos en Thunder Client (préstamos y novedades).
INSERT INTO users (id, email, nombre, rol, activo) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'admin.sena@sena.edu.co', 'Carlos Administrador', 'ADMIN', true),
  ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'guarda.seguridad@sena.edu.co', 'Alberto Guarda', 'GUARDA', true),
  ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'instructor.ti@sena.edu.co', 'Diana Instructor', 'INSTRUCTOR', true);

INSERT INTO rooms (id, nombre, bloque, capacidad_pcs, estado) VALUES
  ('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'Sala 302 TI', 'Bloque 3', 2, 'OPERATIVO'),
  ('e4eebc99-9c0b-4ef8-bb6d-6bb9bd380e55', 'Sala 303', 'Bloque 3', 30, 'OPERATIVO'),
  ('f5eebc99-9c0b-4ef8-bb6d-6bb9bd380f66', 'Sala 400', 'Bloque 4', 20, 'MANTENIMIENTO');

INSERT INTO equipment (id, placa_sena, codigo_activo, tipo, room_id, estado) VALUES
  ('a6eebc99-9c0b-4ef8-bb6d-6bb9bd380a66', 'SENA-PC-302-1', 'ACT-PC-302-1', 'COMPUTADOR', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'OPERATIVO'),
  ('b7eebc99-9c0b-4ef8-bb6d-6bb9bd380b77', 'SENA-PC-302-2', 'ACT-PC-302-2', 'COMPUTADOR', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'OPERATIVO'),
  ('c8eebc99-9c0b-4ef8-bb6d-6bb9bd380c88', 'SENA-MOUSE-302-1', 'ACT-MOUSE-302-1', 'MOUSE', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'OPERATIVO');
