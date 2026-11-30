import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Helper para montar questões de forma compacta.
const q = (pergunta, [opcaoA, opcaoB, opcaoC, opcaoD, opcaoE], respostaCorreta, explicacao) => ({
  pergunta,
  opcaoA,
  opcaoB,
  opcaoC,
  opcaoD,
  opcaoE,
  respostaCorreta,
  explicacao,
});

async function main() {
  console.log('🌎 Iniciando seed do geoGoats...');

  // ATENÇÃO: apaga TODOS os dados existentes antes de inserir os exemplos.
  // TRUNCATE ... RESTART IDENTITY zera os contadores de ID, então, a cada
  // execução, os registros voltam a ter id 1, 2, 3... (deleteMany não faz isso).
  // Os nomes abaixo são os de @@map no schema.prisma.
  await prisma.$executeRaw`TRUNCATE TABLE "simulados", "dicas", "video_aulas", "temas", "noticias", "carreiras", "estagios", "usuarios", "participantes" RESTART IDENTITY CASCADE`;

  // ---------------------------------------------------------------
  // PARTICIPANTES (idade agora é Int)
  // ---------------------------------------------------------------
  const participantesCriados = await prisma.participantes.createMany({
    data: [
      { nome: 'Arthur Morais', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/201222799?s=400&u=090d45c9e4e5bd0bbe9ff6e7f891b905ac8744b7&v=4', idade: 17, email: 'arthur.m.santos20@aluno.senai.br' },
      { nome: 'Gustavo Lisboa', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/155676204?v=4', idade: 17, email: 'gustavo.t.lisboa@aluno.senai.br' },
      { nome: 'Fábio Henrique', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/201291219?v=4', idade: 17, email: 'fabio.trevizolli@aluno.senai.br' },
      { nome: 'João Gomes', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/203624805?v=4', idade: 18, email: 'joao.v.gomes50@aluno.senai.br' },
      { nome: 'Rafael Santos', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/202285790?v=4', idade: 18, email: 'rafael.s.mendes6@aluno.senai.br' },
      { nome: 'João Stopiglia', curso: 'Desenvolvimento de Sistemas', foto: 'https://avatars.githubusercontent.com/u/197295392?v=4', idade: 18, email: 'joao.stopiglia@aluno.senai.br' },
    ],
  });

  // ---------------------------------------------------------------
  // TEMAS (novo model) — vinculam vídeos, dicas e simulados
  // ---------------------------------------------------------------
  const temasData = [
    { slug: 'geografia-agraria', nome: 'Geografia Agrária', descricao: 'Estrutura fundiária, agricultura familiar, agronegócio e conflitos no campo.' },
    { slug: 'questoes-ambientais-biomas', nome: 'Questões Ambientais e Biomas Brasileiros', descricao: 'Problemas ambientais, mudanças climáticas, desmatamento, sustentabilidade e os seis biomas brasileiros.' },
    { slug: 'urbanizacao', nome: 'Urbanização e Dinâmicas Urbanas', descricao: 'Crescimento das cidades, rede urbana, metropolização, segregação socioespacial e desafios urbanos.' },
    { slug: 'globalizacao', nome: 'Globalização e Geografia Econômica', descricao: 'Fluxos globais, empresas transnacionais, blocos econômicos e divisão internacional do trabalho.' },
    { slug: 'demografia-migracoes', nome: 'Demografia e Migrações', descricao: 'Crescimento populacional, pirâmides etárias, transição demográfica e migrações.' },
    { slug: 'cartografia', nome: 'Cartografia', descricao: 'Leitura de mapas, escalas, coordenadas geográficas e projeções cartográficas.' },
    { slug: 'clima', nome: 'Clima, Tempo e Massas de Ar', descricao: 'Elementos e fatores do clima, diferença entre tempo e clima e atuação das massas de ar.' },
    { slug: 'relevo', nome: 'Relevo e Agentes Modeladores', descricao: 'Formas de relevo e ação de agentes internos e externos.' },
    { slug: 'geopolitica', nome: 'Geopolítica e Organização Mundial', descricao: 'Relações de poder, conflitos territoriais, blocos econômicos e organizações internacionais.' },
  ];

  const temas = {};
  for (const t of temasData) {
    temas[t.slug] = await prisma.tema.create({ data: t });
  }
  const tid = (slug) => temas[slug].id;

  // ---------------------------------------------------------------
  // VIDEOAULAS (antigo "conteudo" agora é "titulo" + temaId)
  // ---------------------------------------------------------------
  const videosCriados = await prisma.videoAula.createMany({
    data: [
      {
        titulo: 'Geografia Agrária e Estrutura Fundiária',
        urlMidia: 'https://www.youtube.com/results?search_query=geografia+agraria+estrutura+fundiaria',
        descricao: 'Estude a concentração de terras, a estrutura fundiária brasileira, a agricultura familiar, o agronegócio e os conflitos no campo.',
        temaId: tid('geografia-agraria'),
      },
      {
        titulo: 'Questões Ambientais e Sustentabilidade',
        urlMidia: 'https://www.youtube.com/results?search_query=questoes+ambientais+sustentabilidade+geografia',
        descricao: 'Conheça os principais problemas ambientais, as mudanças climáticas, a poluição, o desmatamento e as práticas de conservação.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Biomas Brasileiros',
        urlMidia: 'https://www.youtube.com/results?search_query=biomas+brasileiros+geografia',
        descricao: 'Explore características de clima, vegetação, fauna, relevo e ameaças aos seis biomas brasileiros.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Urbanização e Dinâmicas Urbanas',
        urlMidia: 'https://www.youtube.com/results?search_query=urbanizacao+dinamicas+urbanas+geografia',
        descricao: 'Compreenda o crescimento das cidades, a rede urbana, a metropolização, a segregação socioespacial e os desafios urbanos.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Globalização e Geografia Econômica',
        urlMidia: 'https://www.youtube.com/results?search_query=globalizacao+geografia+economica',
        descricao: 'Analise os fluxos de mercadorias, capitais e informações, as empresas transnacionais e a divisão internacional do trabalho.',
        temaId: tid('globalizacao'),
      },
      {
        titulo: 'Demografia e Migrações',
        urlMidia: 'https://www.youtube.com/results?search_query=demografia+migracoes+geografia',
        descricao: 'Aprenda sobre crescimento populacional, pirâmides etárias, transição demográfica, migrações e distribuição da população.',
        temaId: tid('demografia-migracoes'),
      },
      {
        titulo: 'Cartografia: Escalas e Projeções',
        urlMidia: 'https://www.youtube.com/results?search_query=cartografia+escalas+projecoes+geografia',
        descricao: 'Revise leitura de mapas, escalas numéricas e gráficas, coordenadas e distorções das projeções cartográficas.',
        temaId: tid('cartografia'),
      },
      {
        titulo: 'Clima, Tempo e Massas de Ar',
        urlMidia: 'https://www.youtube.com/results?search_query=clima+tempo+massas+de+ar+brasil',
        descricao: 'Diferencie tempo e clima e entenda os elementos climáticos, os fatores do clima e a atuação das massas de ar.',
        temaId: tid('clima'),
      },
      {
        titulo: 'Relevo e Agentes Modeladores',
        urlMidia: 'https://www.youtube.com/results?search_query=relevo+agentes+modeladores+geografia',
        descricao: 'Estude as formas de relevo e a ação de agentes internos e externos, como tectonismo, intemperismo e erosão.',
        temaId: tid('relevo'),
      },
      {
        titulo: 'Geopolítica e Organização Mundial',
        urlMidia: 'https://www.youtube.com/results?search_query=geopolitica+organizacao+mundial+geografia',
        descricao: 'Entenda as relações de poder, os conflitos territoriais, os blocos econômicos e o papel das organizações internacionais.',
        temaId: tid('geopolitica'),
      },
    ],
  });

  // ---------------------------------------------------------------
  // DICAS (antigo "conteudo" -> "titulo"; antigo "dicas" -> "conteudo")
  // ---------------------------------------------------------------
  const dicasCriadas = await prisma.dica.createMany({
    data: [
      {
        titulo: 'Diferencie tempo atmosférico e clima.',
        conteudo: 'Tempo é o estado momentâneo da atmosfera. Clima é o comportamento médio das condições atmosféricas observado durante longos períodos, geralmente de pelo menos 30 anos.',
        temaId: tid('clima'),
      },
      {
        titulo: 'Lembre-se de como a escala cartográfica funciona.',
        conteudo: 'A escala 1:100.000 indica que 1 cm no mapa representa 100.000 cm na realidade, ou seja, 1 km. Quanto menor o denominador, maior o nível de detalhe.',
        temaId: tid('cartografia'),
      },
      {
        titulo: 'Use a rosa dos ventos para interpretar direções.',
        conteudo: 'Os pontos cardeais são norte, sul, leste e oeste. Nordeste, sudeste, sudoeste e noroeste são pontos colaterais que ajudam a indicar direções intermediárias.',
        temaId: tid('cartografia'),
      },
      {
        titulo: 'Não confunda latitude com longitude.',
        conteudo: 'Latitude é a distância angular em relação à Linha do Equador, ao norte ou ao sul. Longitude é a distância angular em relação ao Meridiano de Greenwich, a leste ou a oeste.',
        temaId: tid('cartografia'),
      },
      {
        titulo: 'Entenda a concentração fundiária brasileira.',
        conteudo: 'A concentração fundiária ocorre quando uma parcela reduzida de proprietários controla grande parte das terras. Relacione o tema à formação histórica do território, à estrutura agrária e aos conflitos no campo.',
        temaId: tid('geografia-agraria'),
      },
      {
        titulo: 'Compare agricultura familiar e agronegócio.',
        conteudo: 'A agricultura familiar tem gestão e trabalho predominantemente ligados à família. O agronegócio reúne atividades articuladas de produção, insumos, processamento, logística e comercialização em diferentes escalas.',
        temaId: tid('geografia-agraria'),
      },
      {
        titulo: 'Estude a modernização do campo sem esquecer seus efeitos.',
        conteudo: 'A mecanização e o uso de tecnologias podem elevar a produtividade, mas também podem ampliar a concentração de renda e terra, reduzir postos de trabalho e intensificar impactos ambientais.',
        temaId: tid('geografia-agraria'),
      },
      {
        titulo: 'Relacione a expansão da fronteira agrícola ao desmatamento.',
        conteudo: 'A abertura de novas áreas para lavouras e pastagens pode pressionar ecossistemas. Observe especialmente a dinâmica do Cerrado e da Amazônia e a importância do planejamento territorial.',
        temaId: tid('geografia-agraria'),
      },
      {
        titulo: 'Conheça os seis biomas brasileiros.',
        conteudo: 'Amazônia, Mata Atlântica, Cerrado, Caatinga, Pantanal e Pampa possuem condições naturais e biodiversidade próprias. Saiba localizar cada um e relacionar clima, vegetação e ameaças.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Associe a Caatinga ao clima semiárido.',
        conteudo: 'A Caatinga apresenta espécies adaptadas à irregularidade das chuvas e aos períodos de seca, como plantas com folhas reduzidas, espinhos e armazenamento de água.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Entenda a importância do Cerrado.',
        conteudo: 'O Cerrado é uma savana tropical com grande biodiversidade e nascentes importantes para bacias hidrográficas. A conversão da vegetação nativa ameaça habitats e recursos hídricos.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Relacione desmatamento e mudanças climáticas.',
        conteudo: 'A remoção e a queima da vegetação liberam gases de efeito estufa e reduzem a capacidade de armazenamento de carbono dos ecossistemas, além de alterar ciclos locais de água.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Diferencie efeito estufa de aquecimento global.',
        conteudo: 'O efeito estufa é um fenômeno natural que mantém a Terra aquecida. O aquecimento global atual está associado à intensificação desse efeito pelo aumento de gases de efeito estufa causado principalmente por atividades humanas.',
        temaId: tid('questoes-ambientais-biomas'),
      },
      {
        titulo: 'Observe a relação entre impermeabilização do solo e enchentes.',
        conteudo: 'A pavimentação reduz a infiltração da água da chuva e aumenta o escoamento superficial. Drenagem adequada, áreas verdes e proteção de várzeas ajudam a reduzir riscos.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Estude as ilhas de calor urbanas.',
        conteudo: 'As ilhas de calor são áreas urbanas mais quentes que seus arredores, devido à concentração de construções, asfalto, pouca vegetação, tráfego e retenção de calor pelos materiais.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Compreenda a segregação socioespacial.',
        conteudo: 'A segregação socioespacial é a distribuição desigual de grupos sociais no espaço urbano, frequentemente relacionada à renda, ao preço da terra e ao acesso desigual a serviços e infraestrutura.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Diferencie crescimento urbano de urbanização.',
        conteudo: 'Crescimento urbano é o aumento da população ou da área construída das cidades. Urbanização é o aumento da proporção da população que vive em áreas urbanas.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Entenda o processo de metropolização.',
        conteudo: 'A metropolização envolve a concentração de população, atividades econômicas e serviços em grandes centros e a integração desses centros com municípios vizinhos por fluxos diários.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Revise o conceito de rede urbana.',
        conteudo: 'A rede urbana é formada por cidades conectadas por fluxos de pessoas, mercadorias, serviços, capitais e informações, com diferentes níveis de influência e funções.',
        temaId: tid('urbanizacao'),
      },
      {
        titulo: 'Relacione globalização e avanços tecnológicos.',
        conteudo: 'Transportes, telecomunicações e tecnologias digitais aceleram fluxos globais, mas seus benefícios não são distribuídos igualmente entre países, regiões e grupos sociais.',
        temaId: tid('globalizacao'),
      },
      {
        titulo: 'Conheça a divisão internacional do trabalho.',
        conteudo: 'A divisão internacional do trabalho descreve a distribuição das atividades produtivas entre países. Considere diferenças de tecnologia, especialização, salários e posição nas cadeias globais.',
        temaId: tid('globalizacao'),
      },
      {
        titulo: 'Não confunda PIB com qualidade de vida.',
        conteudo: 'O Produto Interno Bruto mede o valor dos bens e serviços finais produzidos. Ele não revela sozinho a distribuição de renda, as condições ambientais ou o acesso a saúde e educação.',
        temaId: tid('globalizacao'),
      },
      {
        titulo: 'Interprete corretamente uma pirâmide etária.',
        conteudo: 'A base representa grupos mais jovens, o meio representa adultos e o topo representa idosos. Mudanças no formato ajudam a identificar natalidade, envelhecimento e transição demográfica.',
        temaId: tid('demografia-migracoes'),
      },
      {
        titulo: 'Diferencie migração, imigração e emigração.',
        conteudo: 'Migração é o deslocamento populacional. Imigração é a entrada de pessoas em um território; emigração é a saída de pessoas de seu território de origem.',
        temaId: tid('demografia-migracoes'),
      },
      {
        titulo: 'Analise as causas dos deslocamentos populacionais.',
        conteudo: 'Migrações podem ocorrer por motivos econômicos, familiares, políticos, conflitos, perseguições, desastres e mudanças ambientais. Muitas vezes, vários fatores atuam juntos.',
        temaId: tid('demografia-migracoes'),
      },
    ],
  });

  // ---------------------------------------------------------------
  // SIMULADOS: 5 questões por tema (agora com temaId)
  // ---------------------------------------------------------------
  const gruposSimulado = [
    {
      slug: 'geografia-agraria',
      nome: 'Geografia Agrária',
      questoes: [
        q('O que caracteriza a concentração fundiária?',
          ['A distribuição igualitária das propriedades rurais', 'O controle de grande parte das terras por um número reduzido de proprietários', 'A substituição de toda atividade agrícola por serviços', 'A ausência de propriedades privadas no campo', 'A divisão das terras exclusivamente em pequenas parcelas'],
          'B', 'A concentração fundiária ocorre quando poucas propriedades, geralmente grandes, reúnem parcela expressiva das terras de um território.'),
        q('Qual alternativa descreve corretamente a agricultura familiar?',
          ['Produção realizada exclusivamente por empresas multinacionais', 'Atividade sem participação do núcleo familiar', 'Unidade produtiva cuja gestão e trabalho são predominantemente familiares', 'Produção voltada somente à exportação de commodities', 'Atividade que não utiliza tecnologias'],
          'C', 'Na agricultura familiar, a gestão do estabelecimento e a mão de obra são predominantemente vinculadas à família, conforme critérios legais específicos.'),
        q('O que é êxodo rural?',
          ['Deslocamento da população do campo para as cidades', 'Migração entre países industrializados', 'Retorno de turistas ao campo', 'Expansão de florestas sobre áreas agrícolas', 'Deslocamento diário entre bairros urbanos'],
          'A', 'Êxodo rural é a saída de pessoas de áreas rurais, frequentemente em direção às cidades, motivada por fatores econômicos e sociais.'),
        q('Qual é uma consequência possível da mecanização agrícola?',
          ['Fim da produção de alimentos', 'Eliminação de toda desigualdade no campo', 'Redução obrigatória da produtividade', 'Aumento da produtividade e redução de determinadas ocupações rurais', 'Impossibilidade de produzir em larga escala'],
          'D', 'Máquinas podem elevar a produtividade e reduzir a necessidade de mão de obra em determinadas etapas, transformando as relações de trabalho no campo.'),
        q('O que representa a fronteira agrícola?',
          ['Limite internacional entre dois países', 'Área onde termina a rede de transportes', 'Limite entre municípios exclusivamente urbanos', 'Região sem possibilidade de uso econômico', 'Avanço das atividades agropecuárias sobre novas áreas'],
          'E', 'A fronteira agrícola é a área de expansão da produção agropecuária, podendo gerar mudanças econômicas, sociais e ambientais.'),
      ],
    },
    {
      slug: 'questoes-ambientais-biomas',
      nome: 'Questões Ambientais e Biomas Brasileiros',
      questoes: [
        q('Qual bioma brasileiro ocupa a maior extensão territorial?',
          ['Pampa', 'Caatinga', 'Amazônia', 'Pantanal', 'Mata Atlântica'],
          'C', 'A Amazônia é o maior bioma brasileiro em extensão e apresenta enorme diversidade de espécies e ecossistemas.'),
        q('Qual bioma possui vegetação adaptada à irregularidade das chuvas e ao clima semiárido?',
          ['Mata Atlântica', 'Caatinga', 'Pampa', 'Pantanal', 'Amazônia'],
          'B', 'A Caatinga possui espécies adaptadas à escassez hídrica e à irregularidade das precipitações.'),
        q('Qual atividade está entre as principais pressões sobre a vegetação nativa do Cerrado?',
          ['Expansão agropecuária e conversão do uso da terra', 'Aumento das geleiras', 'Pesca oceânica', 'Construção de plataformas marítimas', 'Expansão de recifes de coral'],
          'A', 'A expansão de lavouras e pastagens está entre os fatores que pressionam a vegetação nativa do Cerrado.'),
        q('O que é biodiversidade?',
          ['Apenas o número de árvores de uma floresta', 'Somente a variedade de animais domésticos', 'A quantidade de chuva de uma região', 'A variedade de formas de vida, genes e ecossistemas', 'A extensão territorial de um país'],
          'D', 'Biodiversidade inclui a variedade de espécies, a diversidade genética e a diversidade de ecossistemas.'),
        q('Qual processo contribui diretamente para a intensificação do aquecimento global?',
          ['Aumento da cobertura vegetal nativa', 'Proteção de nascentes', 'Recuperação de áreas degradadas', 'Ampliação de corredores ecológicos', 'Emissão de gases de efeito estufa pela queima de combustíveis fósseis'],
          'E', 'A queima de combustíveis fósseis libera dióxido de carbono e outros gases que intensificam o efeito estufa.'),
      ],
    },
    {
      slug: 'urbanizacao',
      nome: 'Urbanização e Dinâmicas Urbanas',
      questoes: [
        q('O que caracteriza o processo de urbanização?',
          ['A redução da população urbana em todos os países', 'O aumento da proporção da população que vive nas cidades', 'O desaparecimento das atividades industriais', 'A substituição de cidades por áreas rurais', 'A interrupção dos deslocamentos populacionais'],
          'B', 'Urbanização é o aumento da proporção da população que reside em áreas urbanas em relação à população total.'),
        q('O que é conurbação?',
          ['Separação de áreas rurais por rios', 'Redução da densidade populacional', 'Encontro e continuidade física das manchas urbanas de municípios vizinhos', 'Criação de uma área exclusivamente agrícola', 'Deslocamento internacional de trabalhadores'],
          'C', 'A conurbação ocorre quando áreas urbanizadas de municípios vizinhos crescem e se unem fisicamente.'),
        q('Qual situação é um exemplo de segregação socioespacial?',
          ['Distribuição igualitária de serviços em toda a cidade', 'Acesso universal à moradia adequada', 'Redução das diferenças entre bairros', 'Concentração de grupos de renda distinta em áreas com infraestrutura muito desigual', 'Ampliação de parques públicos em todos os bairros'],
          'D', 'A segregação socioespacial expressa desigualdades na localização dos grupos sociais e no acesso à infraestrutura e aos serviços urbanos.'),
        q('Qual medida pode ajudar a reduzir enchentes em áreas urbanas?',
          ['Ampliar a impermeabilização de todas as superfícies', 'Ocupar várzeas e margens de rios', 'Eliminar áreas verdes', 'Canalizar todos os cursos d’água sem planejamento', 'Ampliar áreas permeáveis e sistemas de drenagem sustentável'],
          'E', 'Áreas permeáveis favorecem a infiltração da água, enquanto sistemas de drenagem bem planejados reduzem o escoamento superficial.'),
        q('O que é uma região metropolitana?',
          ['Conjunto de municípios integrados por funções e fluxos urbanos em torno de uma metrópole', 'Área rural sem relações com cidades', 'Município com população obrigatoriamente inferior a mil habitantes', 'Território formado apenas por parques nacionais', 'Conjunto de países que compartilham a mesma moeda'],
          'A', 'Regiões metropolitanas reúnem municípios integrados por relações socioeconômicas e funções urbanas, geralmente articulados por uma metrópole.'),
      ],
    },
    {
      slug: 'globalizacao',
      nome: 'Globalização e Geografia Econômica',
      questoes: [
        q('Qual característica está associada à globalização econômica?',
          ['Fim das relações comerciais entre países', 'Isolamento completo dos mercados nacionais', 'Integração crescente de mercados, produção e fluxos financeiros', 'Desaparecimento das redes de transporte', 'Proibição dos investimentos internacionais'],
          'C', 'A globalização econômica amplia a integração entre economias por meio do comércio, dos investimentos e das cadeias produtivas.'),
        q('O que são empresas transnacionais?',
          ['Empresas que atuam somente em uma cidade', 'Empresas que possuem atividades ou operações em diferentes países', 'Organizações sem atividade econômica', 'Órgãos públicos municipais', 'Cooperativas restritas a um bairro'],
          'B', 'Empresas transnacionais mantêm operações em mais de um país e articulam produção, serviços e mercados em escala internacional.'),
        q('O que representa a divisão internacional do trabalho?',
          ['A divisão dos bairros de uma cidade', 'A separação dos poderes políticos', 'A distribuição de rios por continentes', 'A distribuição de etapas e atividades produtivas entre países', 'A organização dos fusos horários'],
          'D', 'A divisão internacional do trabalho expressa como diferentes países se especializam e participam das atividades produtivas mundiais.'),
        q('Qual fator contribuiu para acelerar os fluxos globais de informação?',
          ['Desenvolvimento das telecomunicações e da internet', 'Redução das redes digitais', 'Fim dos satélites de comunicação', 'Proibição do transporte aéreo', 'Desaparecimento dos cabos submarinos'],
          'A', 'A expansão da internet, das telecomunicações e das tecnologias digitais tornou a circulação de informações muito mais rápida.'),
        q('O que é um bloco econômico?',
          ['Uma cadeia montanhosa', 'Uma divisão climática continental', 'Uma área de preservação ambiental', 'Um conjunto de cidades sem relações comerciais', 'Um acordo entre países para promover integração econômica e comercial'],
          'E', 'Blocos econômicos são formas de integração entre países que estabelecem acordos para facilitar relações comerciais e, em alguns casos, aprofundar a integração.'),
      ],
    },
    {
      slug: 'demografia-migracoes',
      nome: 'Demografia e Migrações',
      questoes: [
        q('Como se calcula a densidade demográfica?',
          ['Dividindo a área pela altitude média', 'Multiplicando a população pela renda', 'Dividindo o número de habitantes pela área do território', 'Somando nascimentos e exportações', 'Dividindo o número de cidades pela população rural'],
          'C', 'A densidade demográfica corresponde à população absoluta dividida pela área do território, geralmente expressa em habitantes por quilômetro quadrado.'),
        q('O que indica a taxa de natalidade?',
          ['O número de óbitos por mil habitantes', 'O número de nascidos vivos em relação à população em determinado período', 'A quantidade de pessoas que emigram', 'A proporção de idosos em uma cidade', 'A área ocupada por crianças'],
          'B', 'A taxa bruta de natalidade relaciona o número de nascidos vivos em um ano à população total, normalmente por mil habitantes.'),
        q('O que é transição demográfica?',
          ['Mudança diária na distribuição dos bairros', 'Transferência de capitais entre países', 'Transformação de áreas rurais em desertos', 'Processo histórico de mudança dos padrões de natalidade e mortalidade', 'Substituição de fronteiras políticas'],
          'D', 'A transição demográfica descreve a passagem de padrões de altas taxas de natalidade e mortalidade para taxas mais baixas, em diferentes etapas.'),
        q('Qual é a diferença entre imigração e emigração?',
          ['Imigração é entrada em um território; emigração é saída do território de origem', 'Ambas significam exclusivamente turismo', 'Imigração é deslocamento diário para o trabalho', 'Emigração ocorre apenas dentro de uma cidade', 'Não existe diferença entre os termos'],
          'A', 'Imigrar significa entrar em um território para nele se estabelecer; emigrar significa sair do território de origem.'),
        q('O que significa envelhecimento populacional?',
          ['Aumento exclusivo da população infantil', 'Redução da expectativa de vida em todas as regiões', 'Aumento da taxa de natalidade', 'Desaparecimento da população adulta', 'Crescimento da participação de pessoas idosas na população'],
          'E', 'O envelhecimento populacional ocorre quando aumenta a proporção de pessoas idosas, processo associado à queda da fecundidade e ao aumento da longevidade.'),
      ],
    },
    {
      slug: 'cartografia',
      nome: 'Cartografia',
      questoes: [
        q('Em um mapa de escala 1:100.000, quanto representa 1 cm no mapa?',
          ['100 m na realidade', '1 km na realidade', '10 km na realidade', '100 km na realidade', '1.000 km na realidade'],
          'B', 'Na escala 1:100.000, cada centímetro no mapa corresponde a 100.000 cm no terreno, ou seja, 1 km.'),
        q('Qual linha imaginária divide a Terra em hemisférios Norte e Sul?',
          ['Meridiano de Greenwich', 'Trópico de Capricórnio', 'Linha do Equador', 'Círculo Polar Ártico', 'Trópico de Câncer'],
          'C', 'A Linha do Equador é o paralelo de latitude 0° e divide o planeta nos hemisférios Norte e Sul.'),
        q('O que as coordenadas geográficas permitem determinar?',
          ['A altitude e a temperatura de um lugar', 'A vegetação e o tipo de solo', 'A distância entre dois continentes', 'A localização de um ponto por latitude e longitude', 'A escala e a legenda de um mapa'],
          'D', 'Latitude e longitude formam um sistema de coordenadas que permite localizar pontos na superfície terrestre.'),
        q('Qual é uma característica da projeção de Mercator?',
          ['Preserva os ângulos locais, mas amplia áreas em altas latitudes', 'Representa todas as áreas com tamanho real', 'Elimina as distorções de qualquer mapa', 'Mantém corretas todas as distâncias entre continentes', 'Mostra apenas regiões próximas ao Equador'],
          'A', 'A projeção de Mercator é conforme: preserva ângulos e formas locais, mas distorce áreas, ampliando-as em altas latitudes.'),
        q('Em uma escala gráfica, o que representa cada segmento indicado?',
          ['A orientação do mapa em relação ao norte', 'A latitude de um ponto específico', 'A altitude do relevo representado', 'A quantidade de símbolos na legenda', 'Uma correspondência entre distância no mapa e distância real'],
          'E', 'A escala gráfica mostra visualmente a relação entre uma distância medida no mapa e a distância correspondente no terreno.'),
      ],
    },
    {
      slug: 'clima',
      nome: 'Clima, Tempo e Massas de Ar',
      questoes: [
        q('Qual alternativa diferencia corretamente tempo atmosférico e clima?',
          ['Tempo é a média de décadas; clima é uma condição de poucas horas', 'Tempo descreve condições momentâneas; clima corresponde a padrões observados por longos períodos', 'Tempo e clima são termos equivalentes', 'Clima depende apenas da temperatura diária', 'Tempo atmosférico ocorre somente em áreas urbanas'],
          'B', 'Tempo atmosférico descreve o estado momentâneo da atmosfera, enquanto clima representa padrões e médias observados por períodos prolongados.'),
        q('Qual fator climático explica a variação de temperatura entre áreas de diferentes altitudes?',
          ['Longitude', 'Vegetação', 'Altitude', 'Correntes marítimas', 'Maritimidade'],
          'C', 'Em geral, a temperatura diminui com o aumento da altitude, pois a pressão e a densidade do ar tendem a ser menores.'),
        q('Qual massa de ar costuma levar calor e umidade da Amazônia para outras regiões do Brasil?',
          ['Massa Polar Atlântica', 'Massa Tropical Atlântica', 'Massa Tropical Continental', 'Massa Equatorial Continental', 'Massa Equatorial Atlântica'],
          'D', 'A Massa Equatorial Continental forma-se sobre a Amazônia e é quente e úmida, podendo influenciar outras regiões do país.'),
        q('O que caracteriza a amplitude térmica?',
          ['Diferença entre as temperaturas máxima e mínima em determinado período', 'Quantidade total de chuva em um ano', 'Velocidade média dos ventos de uma região', 'Altitude média de uma estação meteorológica', 'Proporção de dias nublados em um mês'],
          'A', 'Amplitude térmica é a diferença entre a temperatura máxima e a mínima registrada em um período ou local.'),
        q('Como a maritimidade tende a influenciar o clima de áreas costeiras?',
          ['Aumenta sempre a amplitude térmica diária', 'Impede a formação de nuvens', 'Reduz a umidade do ar durante todo o ano', 'Elimina a influência dos ventos', 'Ameniza as variações de temperatura e favorece maior umidade'],
          'E', 'A proximidade do oceano tende a moderar as variações térmicas e aumentar a umidade, embora os efeitos dependam das condições locais.'),
      ],
    },
    {
      slug: 'relevo',
      nome: 'Relevo e Agentes Modeladores',
      questoes: [
        q('Qual processo está associado ao movimento das placas tectônicas?',
          ['Intemperismo químico', 'Tectonismo', 'Sedimentação fluvial', 'Erosão eólica', 'Laterização'],
          'B', 'O tectonismo resulta dos movimentos da crosta associados à dinâmica interna da Terra e pode formar dobramentos e falhas.'),
        q('O que é intemperismo?',
          ['Transporte de sedimentos por rios', 'Acúmulo de materiais em áreas baixas', 'Desagregação e alteração das rochas no próprio local', 'Movimento de placas no fundo oceânico', 'Formação de correntes marítimas'],
          'C', 'Intemperismo é o conjunto de processos físicos, químicos e biológicos que alteram ou desagregam as rochas in situ.'),
        q('Qual agente externo transporta sedimentos e pode escavar vales?',
          ['Vulcanismo', 'Abalos sísmicos', 'Tectonismo', 'Água corrente', 'Movimento das placas'],
          'D', 'A água corrente erode e transporta materiais, contribuindo para a esculturação de vales e outras formas de relevo.'),
        q('Qual alternativa descreve uma planície?',
          ['Área geralmente pouco inclinada, onde costuma predominar a deposição de sedimentos', 'Área elevada onde predomina exclusivamente o vulcanismo', 'Depressão sempre abaixo do nível do mar', 'Superfície montanhosa formada apenas por geleiras', 'Área onde não ocorrem processos erosivos'],
          'A', 'Planícies são áreas relativamente planas, geralmente associadas à deposição de sedimentos por rios, mares ou outros agentes.'),
        q('Como se denomina o desgaste e a remoção de materiais da superfície terrestre?',
          ['Dobramento', 'Subducção', 'Solidificação', 'Metamorfismo', 'Erosão'],
          'E', 'Erosão é o desgaste e a remoção de materiais da superfície por agentes como água, vento, gelo e gravidade.'),
      ],
    },
    {
      slug: 'geopolitica',
      nome: 'Geopolítica e Organização Mundial',
      questoes: [
        q('O que é geopolítica?',
          ['Estudo exclusivo das formas de relevo', 'Análise das relações entre poder, território e estratégias dos atores políticos', 'Classificação dos climas por latitude', 'Representação cartográfica de dados populacionais', 'Estudo apenas das fronteiras municipais'],
          'B', 'A geopolítica analisa como o poder e as estratégias de Estados e outros atores se relacionam com o território.'),
        q('Qual é uma função central da Organização das Nações Unidas (ONU)?',
          ['Definir uma moeda única para todos os países', 'Administrar diretamente os governos nacionais', 'Promover cooperação internacional e contribuir para a manutenção da paz', 'Substituir as organizações regionais', 'Controlar todo o comércio mundial'],
          'C', 'A ONU reúne países para promover cooperação internacional e atua em temas como paz e segurança, direitos humanos e desenvolvimento.'),
        q('O que caracteriza um bloco econômico?',
          ['Aliança militar sem acordos comerciais', 'Grupo de cidades de um mesmo país', 'Organização dedicada exclusivamente à preservação ambiental', 'Acordo entre países para facilitar o comércio e promover integração econômica', 'Fronteira natural compartilhada por vários países'],
          'D', 'Blocos econômicos são formados por países que estabelecem acordos de integração, como redução de barreiras comerciais.'),
        q('O que significa soberania estatal?',
          ['Autoridade de um Estado para exercer poder e tomar decisões em seu território', 'Ausência de fronteiras e instituições políticas', 'Dependência obrigatória de uma organização internacional', 'Divisão de um país em zonas climáticas', 'Livre circulação de qualquer exército estrangeiro'],
          'A', 'Soberania é a autoridade política de um Estado sobre seu território e sua população, observados os compromissos internacionais assumidos.'),
        q('Qual é um exemplo de conflito por território?',
          ['Acordo para intercâmbio cultural entre universidades', 'Cooperação científica sobre mudanças climáticas', 'Criação de uma reserva natural sem disputa de limites', 'Adoção de um sistema comum de medidas', 'Disputa entre atores políticos pelo controle ou reconhecimento de uma área'],
          'E', 'Conflitos territoriais envolvem disputas pelo controle, pela posse ou pelo reconhecimento de áreas e fronteiras.'),
      ],
    },
  ];

  const simulados = gruposSimulado.flatMap((g) =>
    g.questoes.map((questao) => ({
      ...questao,
      conteudo: g.nome,
      materia: g.nome,
      temaId: tid(g.slug),
    }))
  );
  await prisma.simulado.createMany({ data: simulados });

  // ---------------------------------------------------------------
  // USUÁRIOS (agora com isAdmin)
  // ---------------------------------------------------------------
  // As senhas são criptografadas antes de serem armazenadas no banco.
  // Altere as senhas pelas variáveis de ambiente antes de usar em produção.
  const senhaAdmin = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const senhaArthur = process.env.SEED_ARTHUR_PASSWORD || 'Arthur@12345';

  if (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_ARTHUR_PASSWORD) {
    console.warn('⚠️  Usando senhas padrão do seed (públicas no repositório). Defina SEED_ADMIN_PASSWORD e SEED_ARTHUR_PASSWORD no .env fora de ambiente de testes.');
  }

  const usuariosCriados = await prisma.usuario.createMany({
    data: [
      {
        nome: 'Administrador',
        email: 'admin@gmail.com',
        senha: await bcrypt.hash(senhaAdmin, 10),
        isAdmin: true,
      },
      {
        nome: 'Arthur Morais',
        email: 'arthur.m.santos20@aluno.senai.br',
        senha: await bcrypt.hash(senhaArthur, 10),
        isAdmin: false,
      },
    ],
  });

  // ---------------------------------------------------------------
  // NOTÍCIAS (campos agora em camelCase: urlImagem / dataPublicacao)
  // Obs.: "resumo" tem limite de 255 caracteres no schema.
  // ---------------------------------------------------------------
    const noticias = [
    {
      titulo: 'Brasil aprova plano para combater o desmatamento até 2030',
      resumo: 'Governo federal aprovou um conjunto de medidas para interromper e reverter o desmatamento e a degradação florestal.',
      conteudo: 'Em novembro de 2026, o governo federal aprovou o Mapa do Caminho brasileiro para interromper e reverter o desmatamento e a degradação florestal até 2030. A proposta reúne ações de conservação e uso sustentável das florestas, restauração, combate ao desmatamento ilegal e prevenção de incêndios. O tema evidencia a relação entre políticas públicas, uso do território e conservação ambiental.',
      urlImagem: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202611/governo-federal-aprova-mapa-do-caminho-brasileiro-para-interromper-e-reverter-o-desmatamento-e-a-degradacao-florestal-ate-2030-1',
      dataPublicacao: new Date('2026-11-06T12:00:00-03:00'),
    },
    {
      titulo: 'Pesquisa aponta impactos ambientais em 74,3% dos municípios brasileiros',
      resumo: 'Levantamento do IBGE identificou ocorrências como secas, alagamentos e deslizamentos em grande parte das cidades.',
      conteudo: 'Dados divulgados pelo IBGE em novembro de 2026 indicaram que 4.140 dos 5.571 municípios brasileiros, equivalentes a 74,3%, registraram algum impacto ambiental nos dois anos anteriores à pesquisa. Entre os eventos considerados estão secas, alagamentos e deslizamentos. O levantamento reforça a importância do planejamento territorial, da prevenção de riscos e da adaptação das cidades às mudanças ambientais.',
      urlImagem: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=1200',
      fonte: 'https://www.canalrural.com.br/politica/ibge-diz-que-743-dos-municipios-registraram-impactos-ambientais-em-dois-anos/',
      dataPublicacao: new Date('2026-11-11T10:00:00-03:00'),
    },
    {
      titulo: 'Desmatamento na Amazônia e no Cerrado registra queda em 2026',
      resumo: 'Monitoramento do INPE apontou redução nas áreas desmatadas dos dois biomas no período de agosto de 2025 a julho de 2026.',
      conteudo: 'Dados do Programa de Monitoramento dos Biomas Brasileiros, divulgados em outubro de 2026, apontaram redução de 41,8% do desmatamento na Amazônia e de 23,8% no Cerrado em comparação com o período anterior. Os números mostram a importância do monitoramento por satélite e permitem discutir políticas de conservação, fiscalização e mudanças no uso da terra.',
      urlImagem: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200',
      fonte: 'https://www.oliberal.com/politica/desmatamento-cai-41-8-na-amazonia-e-23-8-no-cerrado-em-um-ano-1.1183514',
      dataPublicacao: new Date('2026-10-16T15:17:00-03:00'),
    },
    {
      titulo: 'Relatório registra redução do desmatamento nos biomas brasileiros em 2025',
      resumo: 'O Relatório Anual do Desmatamento apontou queda de 20,6% na área desmatada em relação a 2024.',
      conteudo: 'O Relatório Anual do Desmatamento no Brasil, divulgado pelo MapBiomas em maio de 2026, registrou 984.794 hectares desmatados em 2025, uma redução de 20,6% em relação a 2024. Apesar da queda, o Cerrado concentrou a maior área desmatada no período. O dado permite discutir diferenças regionais, expansão agropecuária e políticas de proteção dos biomas.',
      urlImagem: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1200',
      fonte: 'https://alerta.mapbiomas.org/wp-content/uploads/sites/17/2026/05/Factsheet-RAD-26052026-1.pdf',
      dataPublicacao: new Date('2026-05-27T06:00:00-03:00'),
    },
    {
      titulo: 'Brasil apresenta dados de emprego e transformações no mercado de trabalho',
      resumo: 'PNAD Contínua divulgou indicadores de ocupação e desocupação referentes ao ano de 2025.',
      conteudo: 'Segundo divulgação do IBGE em janeiro de 2026, a taxa anual de desocupação no Brasil foi de 5,6% em 2025. O levantamento também apresentou mudanças na distribuição da ocupação entre setores econômicos, incluindo indústria, serviços e atividades agropecuárias. Os indicadores ajudam a compreender a organização econômica do território e as diferenças entre atividades urbanas e rurais.',
      urlImagem: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200',
      fonte: 'https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/45759',
      dataPublicacao: new Date('2026-01-30T09:00:00-03:00'),
    },
    {
      titulo: 'COP30 coloca a Amazônia no centro do debate climático internacional',
      resumo: 'A conferência realizada em Belém ampliou a atenção global sobre florestas, financiamento climático e adaptação.',
      conteudo: 'A COP30, realizada em Belém, no Pará, em novembro de 2025, levou a discussão climática internacional para a Amazônia. A conferência reuniu governos, cientistas, organizações e representantes da sociedade civil para debater redução de emissões, adaptação, financiamento climático e proteção das florestas. O encontro também destacou a importância dos povos indígenas e das comunidades tradicionais na conservação dos territórios.',
      urlImagem: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200',
      fonte: 'https://unfccc.int/cop30',
      dataPublicacao: new Date('2025-11-21T12:00:00-03:00'),
    },
    {
      titulo: 'Cidades brasileiras enfrentam o desafio de se adaptar a eventos extremos',
      resumo: 'Secas, ondas de calor, enchentes e deslizamentos reforçam a necessidade de planejamento urbano e prevenção.',
      conteudo: 'Eventos extremos representam desafios crescentes para cidades de diferentes regiões. A ocupação de áreas de risco, a impermeabilização do solo, a retirada de vegetação e a infraestrutura insuficiente podem ampliar os impactos de chuvas intensas e ondas de calor. Medidas como sistemas de alerta, drenagem, arborização e ordenamento territorial são importantes para reduzir vulnerabilidades.',
      urlImagem: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200',
      fonte: 'https://www.canalrural.com.br/politica/ibge-diz-que-743-dos-municipios-registraram-impactos-ambientais-em-dois-anos/',
      dataPublicacao: new Date('2026-11-11T12:00:00-03:00'),
    },
    {
      titulo: 'Monitoramento por satélite fortalece a fiscalização ambiental no Brasil',
      resumo: 'Informações espaciais ajudam a identificar alterações na cobertura vegetal e orientar ações de fiscalização.',
      conteudo: 'O monitoramento por satélite é uma ferramenta importante para acompanhar mudanças na cobertura e no uso da terra. No Brasil, sistemas do INPE produzem informações que apoiam a identificação de alertas e o acompanhamento do desmatamento. Esses dados ajudam órgãos públicos, pesquisadores e a sociedade a compreender a dinâmica territorial e avaliar políticas ambientais.',
      urlImagem: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200',
      fonte: 'https://www.oliberal.com/politica/desmatamento-cai-41-8-na-amazonia-e-23-8-no-cerrado-em-um-ano-1.1183514',
      dataPublicacao: new Date('2026-10-20T12:00:00-03:00'),
    },
    {
      titulo: 'Expansão agropecuária mantém o debate sobre uso sustentável do Cerrado',
      resumo: 'O avanço de atividades produtivas na região do Matopiba evidencia a tensão entre produção, conservação e recursos hídricos.',
      conteudo: 'O Cerrado é estratégico para a biodiversidade e para a disponibilidade de água em diversas bacias hidrográficas brasileiras. A expansão agropecuária em áreas do Matopiba, região que abrange partes do Maranhão, Tocantins, Piauí e Bahia, exige atenção ao planejamento do uso da terra, à conservação da vegetação nativa e à proteção de nascentes. Dados recentes de monitoramento do desmatamento ajudam a acompanhar essas transformações.',
      urlImagem: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200',
      fonte: 'https://www.oliberal.com/politica/desmatamento-cai-41-8-na-amazonia-e-23-8-no-cerrado-em-um-ano-1.1183514',
      dataPublicacao: new Date('2026-10-22T12:00:00-03:00'),
    },
    {
      titulo: 'Envelhecimento populacional amplia desafios para as políticas públicas',
      resumo: 'Mudanças na estrutura etária exigem adaptações em saúde, previdência, mobilidade e planejamento das cidades.',
      conteudo: 'A transição demográfica altera a composição etária da população e aumenta a participação relativa de pessoas idosas em muitos países, inclusive no Brasil. Esse processo tem impactos sobre a organização dos serviços de saúde, a previdência, o mercado de trabalho, a acessibilidade e o planejamento urbano. A análise de pirâmides etárias e indicadores demográficos ajuda a compreender essas mudanças.',
      urlImagem: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1200',
      fonte: 'https://www.ibge.gov.br/estatisticas/sociais/populacao.html',
      dataPublicacao: new Date('2026-09-15T12:00:00-03:00'),
    },
  ];
  await prisma.noticia.createMany({ data: noticias });

  // ---------------------------------------------------------------
  // CARREIRAS (novo model) — exemplos ilustrativos, ajuste à vontade
  // ---------------------------------------------------------------
  const carreiras = [
    {
      nome: 'Geógrafo',
      descricao: 'Estuda a organização do espaço, a relação entre sociedade e natureza e as dinâmicas territoriais, atuando em planejamento, pesquisa, educação e gestão ambiental.',
      cursosRelacionados: ['Geografia (Bacharelado)', 'Geografia (Licenciatura)'],
      habilidades: ['Análise espacial', 'Cartografia', 'Pesquisa de campo', 'Interpretação de dados'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Geoprocessamento e Sensoriamento Remoto',
      descricao: 'Trabalha com sistemas de informação geográfica (SIG), imagens de satélite e mapeamento para apoiar decisões em meio ambiente, agricultura, logística e urbanismo.',
      cursosRelacionados: ['Geografia', 'Engenharia Cartográfica', 'Engenharia Ambiental', 'Ciência da Computação'],
      habilidades: ['SIG (QGIS/ArcGIS)', 'Sensoriamento remoto', 'Banco de dados espaciais', 'Programação (Python)'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Urbanista e Planejador Urbano',
      descricao: 'Planeja o uso do solo, a mobilidade, a infraestrutura e o desenvolvimento das cidades, buscando reduzir desigualdades e riscos urbanos.',
      cursosRelacionados: ['Arquitetura e Urbanismo', 'Geografia', 'Engenharia Civil', 'Gestão Pública'],
      habilidades: ['Planejamento territorial', 'Legislação urbanística', 'Análise de dados urbanos', 'Visão sistêmica'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Analista Ambiental',
      descricao: 'Avalia impactos ambientais, acompanha licenciamentos, monitora recursos naturais e propõe ações de conservação e uso sustentável.',
      cursosRelacionados: ['Engenharia Ambiental', 'Ciências Biológicas', 'Geografia', 'Gestão Ambiental'],
      habilidades: ['Legislação ambiental', 'Diagnóstico ambiental', 'Elaboração de relatórios', 'Monitoramento de indicadores'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Desenvolvedor de Software',
      descricao: 'Projeta, desenvolve e mantém sistemas, aplicativos e sites, podendo atuar em diversas áreas, inclusive com dados geográficos e plataformas educacionais.',
      cursosRelacionados: ['Ciência da Computação', 'Análise e Desenvolvimento de Sistemas', 'Engenharia de Software', 'Sistemas de Informação'],
      habilidades: ['Lógica de programação', 'Banco de dados', 'Versionamento (Git)', 'Resolução de problemas'],
      salarioMedio: 'Varia conforme região, experiência e senioridade',
    },
  ];
  await prisma.carreira.createMany({ data: carreiras });

  // ---------------------------------------------------------------
  // ESTÁGIOS (novo model) — exemplos fictícios, só para testar a interface
  // ---------------------------------------------------------------
  const estagios = [
    {
      titulo: 'Estágio em Geoprocessamento (exemplo)',
      descricao: 'Apoio na produção de mapas temáticos, organização de bases de dados espaciais e análise de imagens de satélite.',
      cursosRelacionados: ['Geografia', 'Engenharia Ambiental', 'Engenharia Cartográfica'],
      empresa: 'Empresa Exemplo Ltda.',
      requisitos: 'Conhecimentos básicos em SIG (QGIS). Cursando a partir do 3º semestre.',
      urlInscricao: null,
    },
    {
      titulo: 'Estágio em Desenvolvimento Web (exemplo)',
      descricao: 'Participação no desenvolvimento e manutenção de aplicações web, com foco em front-end e integração com APIs.',
      cursosRelacionados: ['Análise e Desenvolvimento de Sistemas', 'Ciência da Computação', 'Sistemas de Informação'],
      empresa: 'Tech Exemplo S.A.',
      requisitos: 'Noções de HTML, CSS, JavaScript e Git.',
      urlInscricao: null,
    },
    {
      titulo: 'Estágio em Planejamento Urbano (exemplo)',
      descricao: 'Auxílio em levantamentos de campo, análise de dados urbanos e elaboração de relatórios técnicos.',
      cursosRelacionados: ['Arquitetura e Urbanismo', 'Geografia', 'Engenharia Civil'],
      empresa: 'Consultoria Exemplo',
      requisitos: 'Boa escrita técnica e familiaridade com mapas e dados territoriais.',
      urlInscricao: null,
    },
  ];
  await prisma.estagio.createMany({ data: estagios });

  console.log('✅ Seed do geoGoats concluído!');
  console.log(`👥 ${participantesCriados.count} participantes cadastrados.`);
  console.log(`🗂️  ${temasData.length} temas cadastrados.`);
  console.log(`🎬 ${videosCriados.count} videoaulas cadastradas.`);
  console.log(`💡 ${dicasCriadas.count} dicas de Geografia cadastradas.`);
  console.log(`📝 ${simulados.length} questões cadastradas (5 por tema).`);
  console.log(`🔐 ${usuariosCriados.count} usuários cadastrados.`);
  console.log(`📰 ${noticias.length} notícias cadastradas.`);
  console.log(`💼 ${carreiras.length} carreiras cadastradas.`);
  console.log(`🎓 ${estagios.length} estágios cadastrados.`);
}

main()
  .catch((erro) => {
    console.error('❌ Erro ao executar o seed:', erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });