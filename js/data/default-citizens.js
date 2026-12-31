/* ==========================================================================
   RPG OS 98 — 50 Registros de Fachada (Base Civil & SVO/IML — SIVORC)
   Registros comuns de 1999 para dar volume realista às buscas no PC do Fred.
   ========================================================================== */

(function (global) {
  'use strict';

  const RAW_FACADE = [
    // [nome, nascimento, estadoCivil, profissao, bairro, rua, pai, mae, conjuge, familiares, patrimonio, status, dataObito, causaObito, cemiterio, jazigo, ocorrencias, obs]
    ['Ademir Cavalcante Nogueira', '14/03/1951 (48 anos)', 'Casado', 'Contador', 'Santana', 'Rua Voluntários da Pátria, 1420', 'Sebastião Nogueira', 'Dalva Cavalcante Nogueira', 'Rosângela M. Nogueira', 'Filhos: Bruno e Camila Nogueira', 'Apartamento quitado em Santana e automóvel Santana 1995', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil atualizado em 1998.'],
    ['Aline Cristina Borges', '29/07/1973 (26 anos)', 'Solteira', 'Bibliotecária', 'Vila Mariana', 'Rua Domingos de Morais, 882, ap. 41', 'Orlando Borges', 'Sueli Aparecida Borges', '', 'Irmão: Renato Borges', 'Sem bens imóveis declarados', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Almirante Teodoro Peixoto', '06/11/1922 (76 anos)', 'Viúvo', 'Militar Reformado', 'Higienópolis', 'Av. Angélica, 1910, ap. 92', 'Joaquim Peixoto', 'Célia Fonseca Peixoto', 'Lúcia Peixoto (falecida)', 'Filha: Beatriz Peixoto Amaral', 'Imóvel em Higienópolis e espólio em inventário', 'Falecido', '18/04/1999 — 06:15', 'Insuficiência cardíaca congestiva (SVO #184/99)', 'Cemitério da Consolação', 'Quadra 12, Jazigo 204', 'Inventário civil em tramitação — 3ª Vara de Sucessões', 'Certidão de óbito emitida sem ressalvas.'],
    ['Amanda Ferreira Lima', '11/02/1968 (31 anos)', 'Casada', 'Farmacêutica', 'Mooca', 'Rua da Mooca, 2315', 'Geraldo Lima', 'Tereza Ferreira Lima', 'Eduardo Tavares Lima', 'Filha: Larissa Ferreira Lima', 'Residência própria e participação em drogaria local', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Antônio Carlos Mendes', '22/09/1938 (61 anos)', 'Casado', 'Relojoeiro', 'Bela Vista', 'Rua Treze de Maio, 514', 'Manoel Mendes', 'Nair Gonçalves Mendes', 'Iracema Souza Mendes', 'Filhos: Paulo e Márcia Mendes', 'Sala comercial no Centro e imóvel residencial', 'Falecido', '03/08/1999 — 19:40', 'Infarto agudo do miocárdio (SVO #319/99)', 'Cemitério do Araçá', 'Quadra 07, Jazigo 088', 'Nada consta', 'Sepultamento autorizado pela família.'],
    ['Aparecida de Fátima Duarte', '05/05/1946 (53 anos)', 'Viúva', 'Costureira', 'Ipiranga', 'Rua Silva Bueno, 1105', 'José Duarte', 'Maria do Carmo Duarte', 'Valdir Duarte (falecido)', 'Filho: Rogério Duarte', 'Casa térrea no Ipiranga', 'Vivo', '', '', '', '', 'Nada consta', 'Beneficiária de pensão previdenciária.'],
    ['Armando Esteves da Rocha', '19/01/1930 (69 anos)', 'Casado', 'Tabelião Aposentado', 'Jardins', 'Alameda Lorena, 640, ap. 34', 'Henrique da Rocha', 'Eulália Esteves', 'Helena Prado da Rocha', 'Filhos: Gustavo e Simone da Rocha', 'Apartamento nos Jardins e terreno em Atibaia', 'Falecido', '12/06/1999 — 14:20', 'Acidente vascular cerebral isquêmico (SVO #247/99)', 'Cemitério da Consolação', 'Quadra 05, Jazigo 041', 'Inventário aberto em 07/1999', 'Laudo confirmatório arquivado no SVO.'],
    ['Beatriz Helena Azevedo', '03/12/1964 (34 anos)', 'Divorciada', 'Arquiteta', 'Pinheiros', 'Rua Teodoro Sampaio, 1744, ap. 12', 'Cláudio Azevedo', 'Sônia Maria Azevedo', '', 'Irmã: Patrícia Azevedo', 'Apartamento financiado em Pinheiros', 'Vivo', '', '', '', '', 'Ação de divórcio consensual concluída (1996)', 'Cadastro regular.'],
    ['Benedito Ramos Filho', '27/08/1941 (58 anos)', 'Casado', 'Motorista de Ônibus', 'Penha', 'Rua Guaiaúna, 430', 'Benedito Ramos', 'Alzira Pereira Ramos', 'Cleide Aparecida Ramos', 'Filhos: Anderson e Juliana Ramos', 'Casa própria na Penha e automóvel Gol 1991', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil atualizado.'],
    ['Bruna Salgado Monteiro', '15/06/1976 (23 anos)', 'Solteira', 'Estudante de Direito', 'Perdizes', 'Rua Cardoso de Almeida, 912, ap. 73', 'Fernando Monteiro', 'Denise Salgado Monteiro', '', 'Pais residentes no mesmo endereço', 'Sem bens imóveis declarados', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Caio César Bittencourt', '09/04/1959 (40 anos)', 'Casado', 'Engenheiro Civil', 'Brooklin', 'Rua Nova York, 328', 'Walter Bittencourt', 'Cármen Lúcia Bittencourt', 'Mônica Vieira Bittencourt', 'Filhos: Lucas e Sofia Bittencourt', 'Residência no Brooklin e dois veículos', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro atualizado em 1999.'],
    ['Célia Regina Fontes', '30/10/1935 (63 anos)', 'Viúva', 'Professora Aposentada', 'Vila Clementino', 'Rua Botucatu, 621, ap. 22', 'Afonso Fontes', 'Odete Ribeiro Fontes', 'Mário Fontes (falecido)', 'Filha: Cristina Fontes Dias', 'Apartamento quitado e caderneta de poupança', 'Falecido', '27/01/1999 — 03:50', 'Pneumonia bacteriana severa (SVO #042/99)', 'Cemitério Vila Mariana', 'Quadra 03, Jazigo 119', 'Nada consta', 'Corpo liberado para funerária municipal.'],
    ['César Augusto Valente', '17/07/1962 (37 anos)', 'Casado', 'Representante Comercial', 'Tatuapé', 'Rua Serra de Bragança, 1088', 'Oswaldo Valente', 'Elza Maria Valente', 'Adriana Costa Valente', 'Filho: Felipe Costa Valente', 'Sobrado no Tatuapé', 'Desaparecido', '', '', '', '', 'B.O. nº 4182/99 — 30º DP (Desaparecimento em 14/09/1999)', 'Aguardando atualização da Delegacia de Desaparecidos.'],
    ['Clarice Nogueira Pimenta', '02/03/1927 (72 anos)', 'Viúva', 'Pianista Aposentada', 'Consolação', 'Rua Augusta, 1185, ap. 61', 'Ernesto Pimenta', 'Amélia Nogueira', 'Lauro Pimenta (falecido)', 'Sobrinha: Mariana Pimenta', 'Apartamento na Consolação e piano de cauda', 'Falecido', '09/05/1999 — 22:10', 'Parada cardiorrespiratória em domicílio (SVO #209/99)', 'Cemitério da Consolação', 'Quadra 19, Jazigo 077', 'Testamento registrado no 4º Tabelionato', 'Verificação concluída sem indícios externos.'],
    ['Cláudio Roberto Santana', '25/11/1955 (43 anos)', 'Casado', 'Mecânico Automotivo', 'Lapa', 'Rua Clélia, 1590', 'Raimundo Santana', 'Lourdes de Jesus Santana', 'Marlene Oliveira Santana', 'Filhos: Diego e Priscila Santana', 'Oficina alugada e residência própria na Lapa', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil regular.'],
    ['Cristina Aparecida Lopes', '13/08/1970 (29 anos)', 'Solteira', 'Enfermeira', 'Saúde', 'Av. Jabaquara, 1340, ap. 55', 'Antônio Lopes', 'Neide Aparecida Lopes', '', 'Irmã: Viviane Lopes', 'Automóvel Uno 1996', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Daniela Cristina Moura', '04/01/1966 (33 anos)', 'Casada', 'Bancária', 'Aclimação', 'Rua Castro Alves, 480, ap. 104', 'Sérgio Moura', 'Ivete Cristina Moura', 'Marcelo Henrique Moura', 'Filho: Gabriel Moura', 'Apartamento financiado na Aclimação', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Décio Oliveira Prado', '16/05/1933 (66 anos)', 'Casado', 'Comerciante de Tecidos', 'Brás', 'Rua Oriente, 742', 'Lázaro Prado', 'Olívia Oliveira Prado', 'Zilda Martins Prado', 'Filhos: Jorge e Cláudia Prado', 'Loja comercial no Brás e casa na Mooca', 'Falecido', '21/07/1999 — 11:05', 'Embolia pulmonar (SVO #298/99)', 'Cemitério do Araçá', 'Quadra 11, Jazigo 162', 'Inventário em fase inicial', 'Óbito atestado pelo SVO Central.'],
    ['Edson Luiz Guimarães', '28/02/1958 (41 anos)', 'Divorciado', 'Eletricista Industrial', 'Vila Prudente', 'Rua Ibitirama, 920', 'Dirceu Guimarães', 'Inês Maria Guimarães', '', 'Filho: Rafael Guimarães', 'Casa térrea na Vila Prudente', 'Vivo', '', '', '', '', 'Ação trabalhista arquivada (1995)', 'Cadastro regular.'],
    ['Elaine Cristina Siqueira', '07/09/1971 (28 anos)', 'Casada', 'Secretária Executiva', 'Bela Vista', 'Rua Rui Barbosa, 310, ap. 82', 'Mário Siqueira', 'Regina Célia Siqueira', 'Fábio Augusto Siqueira', 'Sem dependentes', 'Automóvel Corsa 1997', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Elias Joaquim Teixeira', '12/12/1925 (73 anos)', 'Viúvo', 'Alfaiate Aposentado', 'Liberdade', 'Rua Galvão Bueno, 534', 'Joaquim Teixeira', 'Francisca Teixeira', 'Aurora Teixeira (falecida)', 'Filhos: Mauro e Lúcia Teixeira', 'Sobrado antigo na Liberdade', 'Falecido', '04/02/1999 — 16:30', 'Insuficiência respiratória aguda (SVO #061/99)', 'Cemitério São Paulo', 'Quadra 08, Jazigo 231', 'Nada consta', 'Certidão expedida em 05/02/1999.'],
    ['Eloísa Helena Vasconcelos', '19/06/1949 (50 anos)', 'Casada', 'Dentista', 'Moema', 'Alameda dos Maracatins, 815, ap. 64', 'Arnaldo Vasconcelos', 'Celina Vasconcelos', 'Ricardo Nunes Vasconcelos', 'Filha: Fernanda Vasconcelos', 'Consultório próprio e apartamento em Moema', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil atualizado.'],
    ['Ernesto Batista Correia', '08/04/1944 (55 anos)', 'Casado', 'Gráfico', 'Cambuci', 'Rua Lins de Vasconcelos, 1210', 'Batista Correia', 'Júlia Alves Correia', 'Tânia Maria Correia', 'Filhos: Tiago e Vanessa Correia', 'Residência no Cambuci', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Fábio Júnior Alencar', '21/10/1975 (23 anos)', 'Solteiro', 'Técnico em Informática', 'Vila Madalena', 'Rua Fradique Coutinho, 945, casa 2', 'Hélio Alencar', 'Vera Lúcia Alencar', '', 'Irmã: Carolina Alencar', 'Sem bens imóveis declarados', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Flávia Regina Cardoso', '15/03/1961 (38 anos)', 'Casada', 'Jornalista', 'Paraíso', 'Rua Vergueiro, 2040, ap. 112', 'Nelson Cardoso', 'Ilda Regina Cardoso', 'Alexandre Prado Cardoso', 'Filho: Pedro Cardoso', 'Apartamento no Paraíso', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil regular.'],
    ['Francisco de Assis Melo', '01/08/1936 (63 anos)', 'Casado', 'Padeiro', 'Freguesia do Ó', 'Av. Itaberaba, 1480', 'Pedro Melo', 'Raimunda Assis Melo', 'Severina Costa Melo', 'Filhos: Carlos, Rita e João Melo', 'Padaria familiar e sobrado', 'Falecido', '15/09/1999 — 05:10', 'Infarto agudo do miocárdio (SVO #381/99)', 'Cemitério São João Batista', 'Quadra 02, Jazigo 095', 'Nada consta', 'Sepultamento realizado em 16/09/1999.'],
    ['Geraldo Magela Rezende', '24/05/1952 (47 anos)', 'Casado', 'Advogado', 'Cerqueira César', 'Rua Haddock Lobo, 712, ap. 48', 'Olegário Rezende', 'Conceição Rezende', 'Silvia Helena Rezende', 'Filhos: Henrique e Marina Rezende', 'Escritório no Centro e imóvel residencial', 'Vivo', '', '', '', '', 'Nada consta', 'Inscrição OAB ativa.'],
    ['Gisele Aparecida Martins', '10/01/1969 (30 anos)', 'Solteira', 'Fisioterapeuta', 'Pompeia', 'Rua Ministro Ferreira Alves, 620', 'João Martins', 'Aparecida Luzia Martins', '', 'Irmão: Leandro Martins', 'Automóvel Palio 1998', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Guilherme Augusto Neves', '03/07/1947 (52 anos)', 'Divorciado', 'Fotógrafo', 'Santa Cecília', 'Rua Jaguaribe, 418, ap. 31', 'Augusto Neves', 'Margarida Neves', '', 'Filha: Luiza Neves', 'Equipamentos fotográficos e imóvel alugado', 'Falecido', '29/03/1999 — 21:00', 'Traumatismo craniano — acidente de trânsito (IML #112/99)', 'Cemitério do Araçá', 'Quadra 14, Jazigo 053', 'B.O. nº 1104/99 — Colisão na Marginal Tietê', 'Laudo necroscópico concluído pelo IML.'],
    ['Heitor de Souza Barros', '14/11/1928 (70 anos)', 'Viúvo', 'Antiquário Aposentado', 'Jardim Paulista', 'Rua Oscar Freire, 1120, ap. 15', 'Vicente Barros', 'Ester de Souza Barros', 'Clarinda Barros (falecida)', 'Sobrinho: Otávio Barros', 'Apartamento no Jardim Paulista e acervo particular', 'Falecido', '02/09/1999 — 09:25', 'Falência múltipla de órgãos (SVO #364/99)', 'Cemitério da Consolação', 'Quadra 09, Jazigo 144', 'Inventário em andamento — 1ª Vara de Sucessões', 'Declaração de óbito arquivada.'],
    ['Inês Maria Albuquerque', '26/04/1954 (45 anos)', 'Casada', 'Professora Estadual', 'Jabaquara', 'Rua dos Comerciários, 210', 'Severino Albuquerque', 'Josefa Maria Albuquerque', 'Djalma Albuquerque', 'Filhos: Rodrigo e Aline Albuquerque', 'Casa própria no Jabaquara', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro civil atualizado.'],
    ['Isabela Cristina Farias', '18/09/1974 (25 anos)', 'Solteira', 'Recepcionista', 'Centro', 'Rua Major Sertório, 390, ap. 77', 'Clóvis Farias', 'Márcia Cristina Farias', '', 'Mãe residente em Campinas', 'Sem bens imóveis declarados', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Jair Benedito Moreira', '09/02/1940 (59 anos)', 'Casado', 'Marceneiro', 'Vila Formosa', 'Av. João XXIII, 1150', 'Benedito Moreira', 'Ana Rosa Moreira', 'Sueli Gomes Moreira', 'Filhos: Fábio e Denise Moreira', 'Casa própria com marcenaria nos fundos', 'Falecido', '11/08/1999 — 17:45', 'Acidente vascular cerebral hemorrágico (SVO #334/99)', 'Cemitério Vila Mariana', 'Quadra 06, Jazigo 210', 'Nada consta', 'Verificação concluída pelo SVO.'],
    ['João Pedro Nascimento', '31/05/1965 (34 anos)', 'Casado', 'Técnico de Som', 'Barra Funda', 'Rua Lopes Chaves, 285', 'Pedro Nascimento', 'Luciana Alves Nascimento', 'Patrícia Lima Nascimento', 'Filha: Beatriz Nascimento', 'Automóvel Escort 1994', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['José Carlos Figueiredo', '07/10/1932 (67 anos)', 'Casado', 'Médico Pediatra Aposentado', 'Alto de Pinheiros', 'Rua Pio XI, 890', 'Carlos Figueiredo', 'Beatriz Figueiredo', 'Nadir Costa Figueiredo', 'Filhos: André e Cláudia Figueiredo', 'Residência em Alto de Pinheiros e casa de veraneio', 'Falecido', '24/05/1999 — 04:15', 'Insuficiência renal crônica (SVO #228/99)', 'Cemitério São Paulo', 'Quadra 04, Jazigo 062', 'Inventário encerrado em 09/1999', 'Óbito natural confirmado.'],
    ['Juliana Santos Ribeiro', '12/06/1972 (27 anos)', 'Solteira', 'Designer Gráfica', 'Vila Olímpia', 'Rua Gomes de Carvalho, 440, ap. 19', 'Luiz Ribeiro', 'Célia Santos Ribeiro', '', 'Irmão: Vinícius Ribeiro', 'Sem bens imóveis declarados', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Lúcia Helena Salles', '23/08/1948 (51 anos)', 'Viúva', 'Corretora de Imóveis', 'Campo Belo', 'Rua Vieira de Morais, 1180, ap. 52', 'Rubens Salles', 'Hilda Maria Salles', 'Marcos Salles (falecido)', 'Filha: Tatiana Salles', 'Apartamento em Campo Belo', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro atualizado em 1999.'],
    ['Luiz Fernando Pacheco', '05/03/1956 (43 anos)', 'Casado', 'Veterinário', 'Butantã', 'Av. Corifeu de Azevedo Marques, 1610', 'Fernando Pacheco', 'Alice Duarte Pacheco', 'Renata Moraes Pacheco', 'Filhos: Gustavo e Júlia Pacheco', 'Clínica veterinária e residência', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Manoel Joaquim Pereira', '16/12/1924 (74 anos)', 'Viúvo', 'Sapateiro Aposentado', 'Belenzinho', 'Rua Júlio de Castilhos, 610', 'Joaquim Pereira', 'Rosa Maria Pereira', 'Elvira Pereira (falecida)', 'Filho: Sérgio Pereira', 'Casa antiga no Belenzinho', 'Falecido', '19/02/1999 — 13:00', 'Pneumonia aspirativa (SVO #088/99)', 'Cemitério São João Batista', 'Quadra 10, Jazigo 184', 'Nada consta', 'Sepultamento em jazigo perpétuo da família.'],
    ['Márcia Regina Tavares', '28/07/1963 (36 anos)', 'Casada', 'Fonoaudióloga', 'Sumaré', 'Rua Apinajés, 1020, ap. 24', 'Rui Tavares', 'Neusa Regina Tavares', 'Roberto Carlos Tavares', 'Filho: Matheus Tavares', 'Apartamento no Sumaré', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Marcos Vinícius Amaral', '11/09/1960 (39 anos)', 'Divorciado', 'Taxista', 'Casa Verde', 'Rua Zilda, 735', 'Antônio Amaral', 'Zuleica Amaral', '', 'Filhos: Caio e Letícia Amaral', 'Automóvel Santana 1997 (táxi)', 'Desaparecido', '', '', '', '', 'B.O. nº 2901/99 — 13º DP (Desaparecimento em 22/06/1999)', 'Veículo localizado abandonado na Zona Norte; buscas em aberto.'],
    ['Maria Aparecida Coelho', '04/04/1937 (62 anos)', 'Viúva', 'Dona de Casa', 'Tucuruvi', 'Av. Nova Cantareira, 1890', 'Sebastião Coelho', 'Júlia Coelho', 'Dário Coelho (falecido)', 'Filhos: Edson, Sônia e Paulo Coelho', 'Residência própria no Tucuruvi', 'Falecido', '30/06/1999 — 07:35', 'Complicações pós-operatórias (SVO #271/99)', 'Cemitério São João Batista', 'Quadra 05, Jazigo 033', 'Nada consta', 'Laudo arquivado sem pendências.'],
    ['Maurício Tadeu Bastos', '19/01/1953 (46 anos)', 'Casado', 'Supervisor Bancário', 'Chácara Santo Antônio', 'Rua Verbo Divino, 650, ap. 81', 'Tadeu Bastos', 'Lygia Maria Bastos', 'Sandra Regina Bastos', 'Filha: Giovanna Bastos', 'Apartamento e título de clube social', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Neusa Maria Guimarães', '08/10/1942 (57 anos)', 'Casada', 'Comerciante (Floricultura)', 'Consolação', 'Rua Maceió, 214', 'Aníbal Guimarães', 'Diva Maria Guimarães', 'Wilson Guimarães', 'Filhos: Marcos e Daniela Guimarães', 'Ponto comercial e imóvel residencial', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Osvaldo Rodrigues Vieira', '27/03/1931 (68 anos)', 'Casado', 'Ferroviário Aposentado', 'Vila Anastácio', 'Rua Fortunato Ferraz, 490', 'Rodrigues Vieira', 'Carmem Vieira', 'Odete Silva Vieira', 'Filhos: Antônio e Sandra Vieira', 'Casa própria na Vila Anastácio', 'Falecido', '07/09/1999 — 15:20', 'Insuficiência cardíaca aguda (SVO #372/99)', 'Cemitério do Araçá', 'Quadra 03, Jazigo 127', 'Nada consta', 'Certidão de óbito liberada no mesmo dia.'],
    ['Patrícia Gomes da Silva', '14/05/1970 (29 anos)', 'Casada', 'Professora Primária', 'Vila Matilde', 'Rua Dona Matilde, 512', 'Edvaldo da Silva', 'Sônia Gomes da Silva', 'Júlio César da Silva', 'Filho: Lucas da Silva', 'Casa financiada em Vila Matilde', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Paulo Sérgio Mendonça', '22/11/1957 (41 anos)', 'Casado', 'Despachante Documentalista', 'Centro', 'Rua Líbero Badaró, 425, ap. 603', 'Sérgio Mendonça', 'Clara Luzia Mendonça', 'Valéria Cristina Mendonça', 'Filha: Amanda Mendonça', 'Sala comercial e apartamento no Centro', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro atualizado em 1999.'],
    ['Renata Oliveira Franco', '06/08/1967 (32 anos)', 'Solteira', 'Psicóloga', 'Vila Mariana', 'Rua Pelotas, 340, ap. 14', 'Humberto Franco', 'Elisa Oliveira Franco', '', 'Irmão: Danilo Franco', 'Consultório compartilhado', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.'],
    ['Sebastião Alves dos Santos', '18/02/1929 (70 anos)', 'Viúvo', 'Zelador Aposentado', 'Pari', 'Rua Hannemann, 315', 'Alves dos Santos', 'Margarida dos Santos', 'Joana dos Santos (falecida)', 'Filho: Cláudio dos Santos', 'Imóvel residencial simples no Pari', 'Falecido', '13/07/1999 — 02:40', 'Broncopneumonia bilateral (SVO #285/99)', 'Cemitério São Paulo', 'Quadra 15, Jazigo 091', 'Nada consta', 'Sepultamento em 14/07/1999.'],
    ['Vera Lúcia Camargo', '25/09/1945 (54 anos)', 'Divorciada', 'Tradutora', 'Higienópolis', 'Rua Maranhão, 520, ap. 43', 'Hélio Camargo', 'Beatriz Camargo', '', 'Filho: André Camargo', 'Apartamento em Higienópolis', 'Vivo', '', '', '', '', 'Nada consta', 'Cadastro regular.']
  ];

  function pad(n, len) {
    return String(n).padStart(len, '0');
  }

  function makeCpf(idx) {
    const a = 104 + ((idx * 17) % 880);
    const b = 112 + ((idx * 29) % 870);
    const c = 105 + ((idx * 43) % 890);
    const d = 10 + ((idx * 13) % 89);
    return `${pad(a, 3)}.${pad(b, 3)}.${pad(c, 3)}-${pad(d, 2)}`;
  }

  function makeRg(idx) {
    const a = 10 + ((idx * 7) % 38);
    const b = 110 + ((idx * 31) % 880);
    const c = 120 + ((idx * 47) % 870);
    const d = (idx * 3 + 5) % 10;
    return `${pad(a, 2)}.${pad(b, 3)}.${pad(c, 3)}-${d}`;
  }

  function makePhone(idx) {
    const p1 = 210 + ((idx * 19) % 740);
    const p2 = 1000 + ((idx * 137) % 8900);
    return `(11) ${p1}-${p2}`;
  }

  const DEFAULT_CITIZENS = RAW_FACADE.map(function (row, i) {
    const num = i + 1;
    return {
      id: 'fac-' + pad(num, 3),
      isFacade: true,
      nome: row[0],
      cpf: makeCpf(num),
      rg: makeRg(num),
      nascimento: row[1],
      estadoCivil: row[2],
      profissao: row[3],
      telefone: makePhone(num),
      endereco: `${row[5]} — ${row[4]}, São Paulo/SP`,
      filiacao: `${row[6]} e ${row[7]}`,
      conjuge: row[8],
      familiares: row[9],
      patrimonio: row[10],
      statusVida: row[11],
      dataObito: row[12],
      causaObito: row[13],
      cemiterio: row[14],
      jazigo: row[15],
      ocorrencias: row[16],
      observacoes: row[17],
      updatedAt: 939859200000 + num * 60000
    };
  });

  if (typeof global !== 'undefined') {
    global.RetroOS = global.RetroOS || {};
    global.RetroOS.DEFAULT_CITIZENS = DEFAULT_CITIZENS;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DEFAULT_CITIZENS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
