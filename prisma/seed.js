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

// Junta parágrafos de texto longo (notícias) com linha em branco entre eles.
const paragrafos = (...linhas) => linhas.join('\n\n');

// Monta a URL padrão de um vídeo do YouTube a partir do ID.
const yt = (id) => `https://www.youtube.com/watch?v=${id}`;

// Validações simples para o seed falhar cedo, com mensagem clara,
// em vez de estourar um erro genérico do banco no meio da execução.
function validar(condicao, mensagem) {
  if (!condicao) throw new Error(`Seed inválido: ${mensagem}`);
}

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
  // Cada "descricao" é uma mini-aula: introdução + conceitos-chave.
  // Os parágrafos são separados por "\n\n" e os itens por "\n".
  // No front, use `white-space: pre-line` (Tailwind: `whitespace-pre-line`)
  // no elemento que exibe a descrição para as quebras de linha aparecerem.
  const temasData = [
    {
      slug: 'geografia-agraria',
      nome: 'Geografia Agrária',
      descricao: paragrafos(
        'A Geografia Agrária estuda como o espaço rural é organizado: quem é dono da terra, o que se produz, como se produz e quem trabalha no campo. No Brasil, esse tema é central porque o país é uma potência agrícola, mas também um dos lugares com maior concentração de terras do mundo.',
        'COMO A CONCENTRAÇÃO DE TERRAS COMEÇOU',
        '• Sesmarias: no período colonial, a Coroa portuguesa doava enormes lotes de terra a poucas pessoas de confiança, dando origem aos latifúndios.\n• Lei de Terras (1850): determinou que a terra só poderia ser obtida por compra. Como ex-escravizados, imigrantes e pobres não tinham dinheiro, ficaram sem acesso à terra, e a concentração se manteve.',
        'CONCEITOS-CHAVE',
        '• Estrutura fundiária: é a forma como as terras estão distribuídas entre os proprietários (quantos imóveis existem e de que tamanho).\n• Latifúndio: grande propriedade rural, muitas vezes com parte da terra pouco aproveitada.\n• Minifúndio: propriedade tão pequena que mal sustenta a família que vive nela.\n• Agricultura familiar: a família é dona do negócio e faz a maior parte do trabalho. Ocupa menos terra, mas produz boa parte dos alimentos do dia a dia, como mandioca, feijão e hortaliças.\n• Agronegócio: cadeia que vai além da lavoura e inclui máquinas, sementes, fertilizantes, indústria, transporte e exportação. É forte em commodities como soja, milho, carne e café.\n• Modernização conservadora: a partir dos anos 1960 e 1970, o campo foi mecanizado e passou a usar mais tecnologia, mas sem mudar a concentração de terras. Isso aumentou a produtividade e, ao mesmo tempo, expulsou trabalhadores do campo (êxodo rural).\n• Fronteira agrícola: é o avanço da agropecuária sobre áreas de vegetação nativa, principalmente no Cerrado (região do Matopiba) e na Amazônia.\n• Reforma agrária: redistribuição de terras improdutivas para famílias sem terra. É uma bandeira de movimentos sociais como o MST.',
        'POR QUE ISSO IMPORTA',
        'A forma como a terra é distribuída influencia a desigualdade social, os conflitos no campo, a produção de alimentos e o desmatamento. No ENEM, o tema costuma aparecer ligado à história do Brasil, aos movimentos sociais e às questões ambientais.'
      ),
    },
    {
      slug: 'questoes-ambientais-biomas',
      nome: 'Questões Ambientais e Biomas Brasileiros',
      descricao: paragrafos(
        'Bioma é um grande conjunto de ecossistemas com clima, vegetação, solo e fauna parecidos. O Brasil tem seis biomas, e cada um enfrenta ameaças diferentes. Entender os biomas é o primeiro passo para entender os problemas ambientais do país.',
        'OS SEIS BIOMAS BRASILEIROS',
        '• Amazônia: o maior bioma do país, com floresta densa, clima quente e úmido e a maior biodiversidade do planeta. Principais ameaças: desmatamento, queimadas, garimpo ilegal e grilagem de terras.\n• Cerrado: savana tropical com árvores de troncos tortos e raízes profundas. É chamado de "berço das águas" porque nele nascem rios de várias bacias importantes. É o bioma que mais perde vegetação para a expansão agropecuária.\n• Mata Atlântica: floresta que acompanha o litoral. É onde vive a maior parte dos brasileiros e, por isso, foi o bioma mais devastado: restou uma pequena parte da cobertura original.\n• Caatinga: o único bioma exclusivamente brasileiro, típico do clima semiárido do Nordeste. As plantas têm espinhos, folhas pequenas e caem no período seco para economizar água. A ameaça principal é a desertificação.\n• Pantanal: a maior planície alagável do mundo, com ciclo de cheias e secas que controla a vida da região. Sofre com incêndios e com a ocupação das áreas no entorno.\n• Pampa: campos do sul do Rio Grande do Sul, usados há séculos para criação de gado. Vem perdendo área para lavouras e silvicultura.',
        'CONCEITOS-CHAVE',
        '• Efeito estufa: fenômeno natural em que alguns gases retêm calor e mantêm a Terra aquecida. Sem ele, o planeta seria gelado.\n• Aquecimento global: é a intensificação do efeito estufa causada pelo aumento de gases como o CO₂, principalmente pela queima de combustíveis fósseis e pelo desmatamento.\n• Desmatamento: remoção da vegetação nativa. Libera carbono, reduz a biodiversidade e altera o regime de chuvas.\n• Biodiversidade: variedade de espécies, genes e ecossistemas de um lugar.\n• Desenvolvimento sustentável: atender às necessidades de hoje sem comprometer as gerações futuras.\n• Unidades de conservação: áreas protegidas por lei, como parques nacionais e reservas.',
        'POR QUE ISSO IMPORTA',
        'Os biomas fornecem água, regulam o clima e sustentam a agricultura. Monitorados por satélite (sistemas como o Prodes, do Inpe), eles mostram como as decisões econômicas e políticas mudam a paisagem do país.'
      ),
    },
    {
      slug: 'urbanizacao',
      nome: 'Urbanização e Dinâmicas Urbanas',
      descricao: paragrafos(
        'Urbanização é o aumento da proporção da população que vive em cidades em relação à população total. No Brasil, esse processo foi muito rápido: em poucas décadas, o país deixou de ser majoritariamente rural e hoje a grande maioria das pessoas vive em áreas urbanas.',
        'COMO O BRASIL SE URBANIZOU',
        '• A industrialização, a partir dos anos 1950, concentrou empregos nas cidades, principalmente no Sudeste.\n• A mecanização do campo e a concentração de terras expulsaram trabalhadores rurais (êxodo rural).\n• As cidades cresceram mais rápido do que a oferta de moradia, transporte e saneamento. O resultado foi a expansão de periferias e favelas.',
        'CONCEITOS-CHAVE',
        '• Crescimento urbano x urbanização: crescimento urbano é a cidade aumentar de tamanho ou de população. Urbanização é a proporção de pessoas na cidade aumentar em relação ao campo.\n• Metrópole: grande cidade que concentra serviços, empregos e influência sobre uma vasta região, como São Paulo e Rio de Janeiro.\n• Região metropolitana: conjunto de municípios integrados a uma metrópole por fluxos diários de pessoas, trabalho e serviços.\n• Conurbação: quando as manchas urbanas de cidades vizinhas crescem e se encontram, formando uma área contínua.\n• Rede e hierarquia urbana: as cidades se conectam e têm níveis diferentes de influência, das metrópoles nacionais às cidades locais.\n• Segregação socioespacial: separação dos grupos sociais no espaço da cidade conforme a renda. Bairros ricos têm infraestrutura completa, enquanto periferias e favelas ficam com menos serviços.\n• Ilha de calor: áreas urbanas mais quentes que o entorno, por causa do asfalto, do concreto e da falta de vegetação.\n• Enchentes urbanas: a impermeabilização do solo impede a infiltração da chuva e aumenta o escoamento, o que causa alagamentos.',
        'POR QUE ISSO IMPORTA',
        'Mobilidade, moradia, violência, saneamento e desastres como enchentes e deslizamentos são problemas urbanos. Entender a urbanização ajuda a explicar a desigualdade dentro das cidades e o papel do planejamento urbano, como o plano diretor.'
      ),
    },
    {
      slug: 'globalizacao',
      nome: 'Globalização e Geografia Econômica',
      descricao: paragrafos(
        'Globalização é o processo de integração econômica, cultural e política entre os países, impulsionado pelos avanços nos transportes e nas telecomunicações. Ela aproximou mercados e pessoas, mas seus benefícios não são distribuídos de forma igual.',
        'O QUE IMPULSIONOU A GLOBALIZAÇÃO',
        '• Revolução técnico-científico-informacional: internet, satélites, cabos submarinos e computadores permitiram que informações e dinheiro circulassem em segundos.\n• Transportes mais baratos: o uso de contêineres e de grandes navios reduziu o custo de levar mercadorias de um continente a outro.\n• Fim da Guerra Fria (1991): o capitalismo se expandiu para quase todo o mundo.',
        'CONCEITOS-CHAVE',
        '• Empresas transnacionais: grandes empresas que atuam em vários países e espalham suas etapas de produção onde é mais vantajoso, com mão de obra barata, incentivos fiscais ou mercado consumidor.\n• Divisão Internacional do Trabalho (DIT): forma como os países se especializam na economia mundial. Historicamente, países ricos exportavam produtos industrializados e países pobres exportavam matérias-primas. Hoje a divisão é mais complexa, mas o Brasil ainda depende muito de commodities.\n• Cadeias globais de valor: um mesmo produto, como um celular, é projetado em um país, tem peças fabricadas em outros e é montado em um terceiro.\n• Fluxos: a globalização se organiza em fluxos de mercadorias, capitais, informações e pessoas.\n• Blocos econômicos: acordos entre países para reduzir barreiras comerciais. Exemplos: Mercosul, União Europeia e USMCA (antigo Nafta).\n• Neoliberalismo: conjunto de ideias que defende menos intervenção do Estado na economia, privatizações e abertura comercial.\n• Desglobalização e protecionismo: reação recente, com países criando tarifas e barreiras para proteger suas indústrias.',
        'POR QUE ISSO IMPORTA',
        'A globalização explica por que o preço da soja na China mexe com a economia do Mato Grosso e por que uma crise em outro continente afeta empregos no Brasil. No ENEM, costuma aparecer ligada a desigualdades, tecnologia e trabalho.'
      ),
    },
    {
      slug: 'demografia-migracoes',
      nome: 'Demografia e Migrações',
      descricao: paragrafos(
        'Demografia é o estudo da população: quantas pessoas existem, como estão distribuídas, como nascem, morrem e se deslocam. Esses dados orientam políticas de saúde, educação, previdência e planejamento das cidades.',
        'CONCEITOS-CHAVE',
        '• População absoluta: número total de habitantes. O Brasil está entre os países mais populosos do mundo.\n• Densidade demográfica: habitantes divididos pela área (hab/km²). Um país pode ser populoso e pouco povoado ao mesmo tempo, como o Brasil.\n• Taxa de natalidade e de mortalidade: número de nascimentos e de mortes por mil habitantes em um ano.\n• Crescimento vegetativo: diferença entre nascimentos e mortes.\n• Taxa de fecundidade: média de filhos por mulher. No Brasil, ela caiu para menos de 2, abaixo do nível de reposição da população.\n• Expectativa de vida: quantos anos, em média, uma pessoa deve viver. No Brasil, as mulheres vivem mais que os homens.',
        'TRANSIÇÃO DEMOGRÁFICA',
        'É a passagem de um padrão com muitos nascimentos e muitas mortes para outro com poucos nascimentos e poucas mortes. Primeiro cai a mortalidade, graças a vacinas e saneamento, e a população cresce rápido. Depois cai a natalidade, com a urbanização, a entrada das mulheres no mercado de trabalho e os métodos contraceptivos, e o crescimento desacelera. O Brasil está em fase avançada desse processo: a população cresce cada vez menos e está envelhecendo.',
        'PIRÂMIDE ETÁRIA',
        'Gráfico que mostra a população por idade e sexo. Base larga indica muitos jovens e alta natalidade, típica de países em desenvolvimento. Topo largo indica muitos idosos e população envelhecida. A pirâmide brasileira está ficando com a base mais estreita e o topo mais largo.',
        'MIGRAÇÕES',
        '• Imigração: entrada de pessoas em um país. Emigração: saída de pessoas do país de origem.\n• Êxodo rural: migração do campo para a cidade.\n• Migração pendular: deslocamento diário entre casa e trabalho em cidades diferentes.\n• Refugiados: pessoas que cruzam fronteiras fugindo de guerras, perseguições ou violações de direitos. Deslocados internos fogem pelos mesmos motivos, mas permanecem no próprio país.\n• Fatores de repulsão e de atração: o que expulsa (pobreza, conflitos, desastres) e o que atrai (empregos, segurança, família).'
      ),
    },
    {
      slug: 'cartografia',
      nome: 'Cartografia',
      descricao: paragrafos(
        'Cartografia é a ciência de representar a superfície da Terra em mapas. Como a Terra é quase esférica e o mapa é plano, todo mapa tem alguma distorção. Saber ler mapas é uma das habilidades mais cobradas em Geografia.',
        'ELEMENTOS DE UM MAPA',
        'Um mapa completo tem título, legenda (o significado dos símbolos e cores), escala, orientação (rosa dos ventos ou seta do norte) e fonte dos dados.',
        'ESCALA',
        '• Escala é a relação entre o tamanho no mapa e o tamanho real.\n• Escala numérica: 1:100.000 significa que 1 cm no mapa vale 100.000 cm na realidade, ou seja, 1 km.\n• Escala gráfica: uma régua desenhada no mapa que mostra a distância real de cada segmento.\n• Escala grande x pequena: quanto MENOR o denominador, MAIOR a escala e MAIS detalhes. Uma planta de bairro (1:5.000) tem escala grande, e um mapa-múndi (1:50.000.000) tem escala pequena.\n• Dica de cálculo: distância real = distância no mapa × denominador. Depois converta as unidades (100.000 cm = 1 km).',
        'COORDENADAS GEOGRÁFICAS',
        '• Paralelos são linhas horizontais. O principal é a Linha do Equador (0°), que divide a Terra em hemisférios Norte e Sul.\n• Meridianos são linhas verticais. O principal é o Meridiano de Greenwich (0°), que divide a Terra em hemisférios Leste e Oeste.\n• Latitude: distância em graus até o Equador, de 0° a 90° Norte ou Sul.\n• Longitude: distância em graus até Greenwich, de 0° a 180° Leste ou Oeste.',
        'FUSOS HORÁRIOS',
        'A Terra gira 360° em 24 horas, então cada fuso equivale a 15° de longitude. Indo para leste, as horas aumentam; indo para oeste, diminuem. O Brasil tem quatro fusos horários, e o horário oficial de Brasília fica 3 horas atrás de Greenwich (UTC−3).',
        'PROJEÇÕES CARTOGRÁFICAS',
        '• Projeção de Mercator: preserva as formas e os ângulos, por isso é ótima para navegação, mas aumenta muito as áreas perto dos polos. A Groenlândia parece do tamanho da África, que na verdade é cerca de 14 vezes maior.\n• Projeção de Peters: preserva o tamanho real das áreas, mas distorce as formas. Foi usada como crítica à visão eurocêntrica do mapa de Mercator.\n• Projeção azimutal ou polar: vista a partir de um ponto, muito usada em mapas dos polos e no símbolo da ONU.'
      ),
    },
    {
      slug: 'clima',
      nome: 'Clima, Tempo e Massas de Ar',
      descricao: paragrafos(
        'Climatologia é o estudo do comportamento da atmosfera. O primeiro passo é não confundir tempo com clima: tempo é o estado da atmosfera agora ("hoje está chovendo"); clima é o padrão médio observado ao longo de pelo menos 30 anos ("o Nordeste tem verões chuvosos").',
        'ELEMENTOS DO CLIMA',
        'São o que medimos: temperatura, umidade, pressão atmosférica, chuvas (precipitação) e ventos.',
        'FATORES DO CLIMA',
        'São o que explica o clima de cada lugar:\n• Latitude: quanto mais perto do Equador, mais calor, porque os raios solares chegam mais diretos.\n• Altitude: quanto mais alto, mais frio, porque o ar é mais rarefeito e retém menos calor.\n• Maritimidade e continentalidade: perto do mar as temperaturas variam menos e há mais umidade; no interior a amplitude térmica é maior.\n• Massas de ar, correntes marítimas, relevo e vegetação também influenciam.',
        'MASSAS DE AR QUE ATUAM NO BRASIL',
        'Massa de ar é um grande volume de ar com temperatura e umidade parecidas, que assume as características do lugar onde se forma.\n• Equatorial continental (mEc): quente e úmida, forma-se na Amazônia e leva chuvas ao interior do país no verão.\n• Equatorial atlântica (mEa): quente e úmida, atua no litoral norte e nordeste.\n• Tropical atlântica (mTa): quente e úmida, forma-se no oceano e traz chuvas ao litoral leste.\n• Tropical continental (mTc): quente e seca, forma-se no Chaco e causa tempo seco no Centro-Oeste.\n• Polar atlântica (mPa): fria e úmida, vem do sul no inverno. Causa as frentes frias, as geadas no Sul e até a friagem na Amazônia.',
        'CLIMAS DO BRASIL',
        '• Equatorial: quente e chuvoso o ano todo (Amazônia).\n• Tropical: verão chuvoso e inverno seco (Brasil central).\n• Tropical de altitude: temperaturas mais amenas (serras do Sudeste).\n• Semiárido: pouca chuva e mal distribuída (sertão nordestino).\n• Subtropical: estações bem definidas e invernos frios (Sul).',
        'EL NIÑO E LA NIÑA',
        'El Niño é o aquecimento anormal das águas do Oceano Pacífico perto do Equador. No Brasil, costuma trazer mais chuva ao Sul e seca ao Norte e ao Nordeste. La Niña é o resfriamento dessas águas e tende a provocar o efeito oposto.'
      ),
    },
    {
      slug: 'relevo',
      nome: 'Relevo e Agentes Modeladores',
      descricao: paragrafos(
        'Relevo são as formas da superfície terrestre: montanhas, planaltos, planícies e depressões. Ele é resultado de uma "disputa" permanente entre forças que vêm de dentro da Terra, criando e elevando o terreno, e forças de fora, desgastando e esculpindo o terreno.',
        'ESTRUTURA DA TERRA',
        'A Terra tem crosta, manto e núcleo. A crosta é dividida em placas tectônicas, que flutuam sobre o manto e se movem alguns centímetros por ano. Nos limites entre as placas acontecem terremotos, vulcões e a formação de cordilheiras.',
        'AGENTES INTERNOS (ENDÓGENOS): CONSTROEM O RELEVO',
        '• Tectonismo: movimento das placas. Quando elas se chocam, formam dobramentos (montanhas como os Andes e o Himalaia). Quando se separam ou deslizam, formam falhas.\n• Vulcanismo: saída de magma do interior da Terra, que forma vulcões e novas rochas.\n• Abalos sísmicos (terremotos): liberação repentina de energia acumulada no encontro entre placas.',
        'AGENTES EXTERNOS (EXÓGENOS): ESCULPEM O RELEVO',
        '• Intemperismo: decomposição ou desagregação da rocha no próprio lugar. Pode ser físico (variação de temperatura que racha a rocha), químico (água reagindo com os minerais) ou biológico (raízes e seres vivos).\n• Erosão: remoção e transporte do material desgastado pela água da chuva e dos rios, pelo vento, pelo gelo ou pela gravidade.\n• Sedimentação: depósito desse material em áreas mais baixas, formando planícies.\n• Ação humana: desmatamento, mineração e construções também aceleram a erosão.',
        'FORMAS DE RELEVO',
        '• Planalto: terreno mais elevado, onde predomina a erosão.\n• Planície: terreno plano e baixo, onde predomina a sedimentação.\n• Depressão: área mais baixa que o entorno.\n• Montanha: elevação de grande altitude, geralmente formada por dobramentos.',
        'E O BRASIL?',
        'O Brasil fica no meio da Placa Sul-Americana, longe das bordas. Por isso não tem dobramentos modernos nem vulcões ativos, e os terremotos são raros e fracos. O relevo brasileiro é antigo e muito desgastado pela erosão, com altitudes modestas e predomínio de planaltos, planícies e depressões.'
      ),
    },
    {
      slug: 'geopolitica',
      nome: 'Geopolítica e Organização Mundial',
      descricao: paragrafos(
        'Geopolítica estuda as relações de poder entre países e outros atores no espaço geográfico: quem controla territórios, recursos e rotas, e como alianças, guerras e acordos mudam o mapa do mundo.',
        'ORDENS MUNDIAIS',
        '• Ordem bipolar (Guerra Fria, 1947-1991): o mundo dividido entre EUA (capitalismo) e URSS (socialismo). Não houve guerra direta entre as duas superpotências, mas sim corrida armamentista, corrida espacial e conflitos indiretos, como as guerras da Coreia e do Vietnã.\n• Nova Ordem Mundial: com o fim da URSS em 1991, os EUA ficaram como única superpotência militar, o que muitos chamam de unipolaridade.\n• Ordem multipolar: hoje o poder econômico e político está mais distribuído entre EUA, China, União Europeia, Rússia e potências emergentes, como Índia e Brasil.',
        'CONCEITOS-CHAVE',
        '• Soberania: autoridade de um Estado sobre seu território e sua população.\n• Território: espaço controlado por um poder, delimitado por fronteiras.\n• Hegemonia: liderança de um país sobre outros, pela força militar, econômica ou cultural.\n• Soft power: capacidade de influenciar pela cultura, pela diplomacia e pela imagem, sem usar a força.\n• Conflitos territoriais: disputas por áreas, fronteiras e recursos, como água, petróleo e minérios, muitas vezes ligadas a questões étnicas e religiosas.\n• Norte e Sul Global: divisão entre países desenvolvidos e países em desenvolvimento, que não segue exatamente a linha do Equador.',
        'ORGANIZAÇÕES INTERNACIONAIS',
        '• ONU: criada em 1945, após a Segunda Guerra, para promover a paz e a cooperação. O Conselho de Segurança tem cinco membros permanentes com poder de veto (EUA, Rússia, China, Reino Unido e França), e muitos países, como o Brasil, defendem sua reforma.\n• OTAN: aliança militar liderada pelos EUA e por países europeus.\n• OMC: organização que regula o comércio internacional.\n• BRICS: grupo de economias emergentes, criado por Brasil, Rússia, Índia e China, depois ampliado com a África do Sul e outros países, que defende mais espaço para o Sul Global nas decisões mundiais.\n• Blocos econômicos: Mercosul e União Europeia são exemplos de integração regional.',
        'POR QUE ISSO IMPORTA',
        'Guerras, sanções, acordos comerciais e disputas por recursos afetam preços, empregos, migrações e o meio ambiente no mundo todo, inclusive no Brasil.'
      ),
    },
  ];

  const temas = {};
  for (const t of temasData) {
    temas[t.slug] = await prisma.tema.create({ data: t });
  }
  const tid = (slug) => {
    validar(temas[slug], `tema "${slug}" não existe em temasData`);
    return temas[slug].id;
  };

  // ---------------------------------------------------------------
  // VIDEOAULAS — vídeos reais do YouTube (2 a 3 por tema)
  // ---------------------------------------------------------------
  // Todas as URLs apontam para aulas públicas de canais educacionais.
  // Se algum vídeo for removido pelo canal, basta trocar o ID em yt('...').
  const videos = [
    // Geografia Agrária
    {
      titulo: 'Estrutura Fundiária do Brasil — aula completa',
      urlMidia: yt('L7J8Ke8_gjs'),
      descricao: 'Aula do professor Ricardo Marcílio que percorre a história da questão fundiária brasileira: as sesmarias do período colonial, a Lei de Terras de 1850 e a legislação agrária que manteve a concentração de terras até hoje.',
      temaId: tid('geografia-agraria'),
    },
    {
      titulo: 'Estrutura fundiária e luta pela terra no Brasil',
      urlMidia: yt('0S2Vz_R89HU'),
      descricao: 'O professor Gustavo Xavier discute como o espaço agrário brasileiro foi produzido, a relação entre latifúndio e minifúndio e os movimentos sociais que reivindicam a reforma agrária.',
      temaId: tid('geografia-agraria'),
    },
    {
      titulo: 'Geografia ENEM 2026: Questão Agrária, Aquecimento Global e Acordos do Clima',
      urlMidia: yt('-Sr8KTyeEY0'),
      descricao: 'Aulão de revisão do Descomplica para o ENEM 2026: estrutura fundiária, Lei de Terras, grilagem e reforma agrária, seguido de aquecimento global e dos principais acordos internacionais sobre o clima.',
      temaId: tid('geografia-agraria'),
    },

    // Questões Ambientais e Biomas
    {
      titulo: 'Mudanças climáticas, aquecimento global e efeito estufa no ENEM',
      urlMidia: yt('s27F-IRjekg'),
      descricao: 'Videoaula do Brasil Escola que diferencia efeito estufa natural e aquecimento global, explica as causas das mudanças climáticas e mostra como o tema costuma ser cobrado no ENEM.',
      temaId: tid('questoes-ambientais-biomas'),
    },
    {
      titulo: 'Problemas Ambientais: Aquecimento Global, Ilha de Calor, El Niño e La Niña',
      urlMidia: yt('M_e78kxShZ0'),
      descricao: 'Aula completa sobre os principais problemas climáticos: intensificação do efeito estufa, ilhas de calor urbanas, El Niño e La Niña, ciclones e enchentes, com foco nas questões de vestibular.',
      temaId: tid('questoes-ambientais-biomas'),
    },
    {
      titulo: 'Biomas brasileiros: Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa e Pantanal',
      urlMidia: yt('Q7EM3qCS0EE'),
      descricao: 'Videoaula que apresenta os seis biomas do Brasil, destacando clima, vegetação, biodiversidade e as principais ameaças a cada um deles.',
      temaId: tid('questoes-ambientais-biomas'),
    },
    {
      titulo: 'Como os biomas brasileiros podem cair no ENEM',
      urlMidia: yt('5UDUhLLO5AQ'),
      descricao: 'No programa Vai Cair no Enem, o professor Charliton Soares revisa os biomas brasileiros e comenta a forma como eles aparecem nas provas.',
      temaId: tid('questoes-ambientais-biomas'),
    },

    // Urbanização
    {
      titulo: 'Lá Vem o Enem: tudo sobre urbanização',
      urlMidia: yt('urQDpJHpw7Q'),
      descricao: 'O professor Rodrigo Leite revisa urbanização, um dos temas mais recorrentes de Ciências Humanas: conceitos, urbanização brasileira e problemas urbanos.',
      temaId: tid('urbanizacao'),
    },
    {
      titulo: 'Urbanização: conurbação, metrópoles, megalópoles e megacidades',
      urlMidia: yt('JhURjqj2te0'),
      descricao: 'Aula do professor Silvester que aprofunda a urbanização a partir dos conceitos de conurbação, metrópole, megalópole e megacidade, com exemplos brasileiros e mundiais.',
      temaId: tid('urbanizacao'),
    },
    {
      titulo: 'Urbanização no Enem: como esse tema é cobrado?',
      urlMidia: yt('dlbu6TgUf4k'),
      descricao: 'Videoaula do Brasil Escola que explica o que é urbanização e analisa como o tema aparece nas questões do ENEM.',
      temaId: tid('urbanizacao'),
    },

    // Globalização
    {
      titulo: 'Globalização — resumo de Geografia para o Enem',
      urlMidia: yt('1JnFqa8bJps'),
      descricao: 'Resumo que relaciona a globalização à expansão do capitalismo, discute quando o processo começou e apresenta seus principais fluxos e consequências.',
      temaId: tid('globalizacao'),
    },
    {
      titulo: 'Globalização e Desglobalização: problemas e separatismo (Brexit e Catalunha)',
      urlMidia: yt('_1fySWjTR50'),
      descricao: 'Aula completa sobre vantagens e problemas da globalização, o movimento de desglobalização e casos de separatismo como o Brexit e a Catalunha.',
      temaId: tid('globalizacao'),
    },

    // Demografia e Migrações
    {
      titulo: 'Transição demográfica: fases no Brasil',
      urlMidia: yt('HeIR3iQ2qB8'),
      descricao: 'O professor Rafael Barreto usa gráficos e as fases brasileiras para explicar o processo de transição demográfica e suas consequências na estrutura etária.',
      temaId: tid('demografia-migracoes'),
    },
    {
      titulo: 'Transição Demográfica: entenda o gráfico e as quatro fases',
      urlMidia: yt('crCY9JjZXi8'),
      descricao: 'Aula completa do professor Diego Sperle sobre como e por que a população muda ao longo do tempo, com destaque para o rápido envelhecimento da população brasileira.',
      temaId: tid('demografia-migracoes'),
    },
    {
      titulo: 'População brasileira e mundial: transição e teorias demográficas',
      urlMidia: yt('TcjV2vRkSJU'),
      descricao: 'Aula completa sobre população brasileira e mundial, transição demográfica e teorias populacionais como malthusiana, neomalthusiana e reformista.',
      temaId: tid('demografia-migracoes'),
    },

    // Cartografia
    {
      titulo: 'Projeções cartográficas: Mercator, Peters e muito mais',
      urlMidia: yt('45kUHLsn_sk'),
      descricao: 'Videoaula do professor Silvester sobre as principais projeções cartográficas, suas distorções e os usos de cada uma, incluindo Mercator e Peters.',
      temaId: tid('cartografia'),
    },
    {
      titulo: 'Escala cartográfica e legenda: como calcular?',
      urlMidia: yt('8YJmJUha05k'),
      descricao: 'Aula passo a passo sobre o cálculo de escalas numéricas e gráficas e a leitura de legendas, conteúdo muito cobrado no ENEM.',
      temaId: tid('cartografia'),
    },
    {
      titulo: 'Escalas cartográficas no Enem',
      urlMidia: yt('le36vtIZW-w'),
      descricao: 'Videoaula do Brasil Escola sobre a relação matemática entre as dimensões reais do terreno e sua representação nos mapas.',
      temaId: tid('cartografia'),
    },

    // Clima
    {
      titulo: 'Climas no Brasil e massas de ar',
      urlMidia: yt('qcL_-ysgkSQ'),
      descricao: 'Aula completa sobre os climas brasileiros (equatorial, tropical, semiárido, subtropical, tropical de altitude) e as massas de ar que atuam no país.',
      temaId: tid('clima'),
    },
    {
      titulo: 'Massas de ar do Brasil: aula completa',
      urlMidia: yt('AuzULERLm-I'),
      descricao: 'Videoaula de climatologia que descreve cada massa de ar que atua no Brasil, sua origem, suas características e seus efeitos no tempo e no clima.',
      temaId: tid('clima'),
    },
    {
      titulo: 'Massas de ar que atuam no Brasil',
      urlMidia: yt('Xhj2LR6jyHw'),
      descricao: 'O professor JeanGrafia explica o que são massas de ar e apresenta as principais características da Massa Polar Atlântica, das massas tropicais e das equatoriais.',
      temaId: tid('clima'),
    },

    // Relevo
    {
      titulo: 'Os agentes internos e externos do relevo (endógenos e exógenos)',
      urlMidia: yt('5sIHC8yYIYw'),
      descricao: 'Vídeo objetivo que mostra quais são e como atuam os agentes internos e externos responsáveis pela formação e transformação do relevo.',
      temaId: tid('relevo'),
    },
    {
      titulo: 'Agentes internos do relevo: tectonismo, vulcanismo e falhamentos',
      urlMidia: yt('SyC_9dPh7Oo'),
      descricao: 'Aula para o Ensino Médio sobre os agentes endógenos que modificam o relevo, como tectonismo, vulcanismo, dobramentos e falhas.',
      temaId: tid('relevo'),
    },
    {
      titulo: 'Agentes externos do relevo: intemperismo, erosão e sedimentação',
      urlMidia: yt('Q6wAL-BUwl4'),
      descricao: 'Aula para o Ensino Médio sobre os agentes exógenos do relevo: intemperismo físico e químico, erosão pela água, vento e gelo e deposição de sedimentos.',
      temaId: tid('relevo'),
    },

    // Geopolítica
    {
      titulo: 'Nova Ordem Mundial',
      urlMidia: yt('0Kcrms9olwo'),
      descricao: 'Videoaula do Brasil Escola sobre a configuração geopolítica posterior à Guerra Fria: histórico, características e debates sobre unipolaridade e multipolaridade.',
      temaId: tid('geopolitica'),
    },
    {
      titulo: 'A Nova Ordem Mundial: unipolaridade e multipolaridade',
      urlMidia: yt('3EHKteDKD7k'),
      descricao: 'Aula de Geografia do Ensino Médio que compara a ordem unipolar dos anos 1990 com o mundo multipolar atual e o papel das potências emergentes.',
      temaId: tid('geopolitica'),
    },
    {
      titulo: 'Nova Ordem Mundial — resumo ilustrado',
      urlMidia: yt('WcjoERdBBTM'),
      descricao: 'Resumo ilustrado e didático de geopolítica sobre a Nova Ordem Mundial, ideal para revisar antes da prova.',
      temaId: tid('geopolitica'),
    },
  ];
  const videosCriados = await prisma.videoAula.createMany({ data: videos });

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
        titulo: 'Saiba o que o El Niño provoca no Brasil.',
        conteudo: 'O El Niño é o aquecimento anormal das águas do Pacífico Equatorial. No Brasil, costuma aumentar as chuvas no Sul e reduzi-las no norte das regiões Norte e Nordeste, além de elevar as temperaturas em boa parte do país. A La Niña tende a produzir efeitos opostos.',
        temaId: tid('clima'),
      },
      {
        titulo: 'Reconheça a Massa Polar Atlântica.',
        conteudo: 'A mPa se forma no sul do Atlântico, é fria e úmida e avança principalmente no inverno, provocando quedas bruscas de temperatura, geadas no Sul e, às vezes, a friagem na Amazônia.',
        temaId: tid('clima'),
      },
      {
        titulo: 'Lembre-se de como a escala cartográfica funciona.',
        conteudo: 'A escala 1:100.000 indica que 1 cm no mapa representa 100.000 cm na realidade, ou seja, 1 km. Quanto menor o denominador, maior a escala e maior o nível de detalhe.',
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
        titulo: 'Calcule fusos horários pela longitude.',
        conteudo: 'A Terra gira 360° em 24 horas, então cada fuso corresponde a 15° de longitude. Indo para leste as horas aumentam; indo para oeste, diminuem.',
        temaId: tid('cartografia'),
      },
      {
        titulo: 'Entenda a concentração fundiária brasileira.',
        conteudo: 'A concentração fundiária ocorre quando uma parcela reduzida de proprietários controla grande parte das terras. Relacione o tema à formação histórica do território (sesmarias e Lei de Terras de 1850), à estrutura agrária e aos conflitos no campo.',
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
        conteudo: 'A abertura de novas áreas para lavouras e pastagens pode pressionar ecossistemas. Observe especialmente o Matopiba (Maranhão, Tocantins, Piauí e Bahia), no Cerrado, e o arco do desmatamento, na Amazônia.',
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
        titulo: 'Conheça os sistemas de monitoramento do desmatamento.',
        conteudo: 'O Prodes, do INPE, calcula a taxa anual oficial de desmatamento (de agosto a julho). O Deter emite alertas quase em tempo real para orientar a fiscalização. O MapBiomas, rede independente, valida alertas em todos os biomas.',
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
      {
        titulo: 'Diferencie refugiado de deslocado interno.',
        conteudo: 'Refugiado é quem cruza uma fronteira internacional fugindo de perseguição, guerra ou violência. Deslocado interno foge pelos mesmos motivos, mas permanece dentro do próprio país.',
        temaId: tid('demografia-migracoes'),
      },
      {
        titulo: 'Separe agentes internos e externos do relevo.',
        conteudo: 'Agentes internos (tectonismo, vulcanismo e abalos sísmicos) criam e elevam formas de relevo. Agentes externos (intemperismo, erosão e sedimentação) desgastam e modelam essas formas ao longo do tempo.',
        temaId: tid('relevo'),
      },
      {
        titulo: 'Não confunda intemperismo com erosão.',
        conteudo: 'Intemperismo é a decomposição ou desagregação da rocha no próprio local. Erosão envolve a remoção e o transporte desse material por água, vento, gelo ou gravidade.',
        temaId: tid('relevo'),
      },
      {
        titulo: 'Lembre-se de que o Brasil não tem dobramentos modernos.',
        conteudo: 'O território brasileiro fica no interior da Placa Sul-Americana, longe de suas bordas. Por isso predominam planaltos, planícies e depressões, com altitudes modestas e baixa atividade sísmica e vulcânica.',
        temaId: tid('relevo'),
      },
      {
        titulo: 'Compare ordem bipolar e multipolar.',
        conteudo: 'Na Guerra Fria, o mundo era bipolar, dividido entre EUA e URSS. Após 1991, falou-se em unipolaridade militar dos EUA; hoje, o poder econômico e político é mais distribuído, com China, União Europeia e emergentes ganhando peso.',
        temaId: tid('geopolitica'),
      },
      {
        titulo: 'Saiba diferenciar zona de livre comércio, união aduaneira e mercado comum.',
        conteudo: 'Na zona de livre comércio, as tarifas entre os membros caem. A união aduaneira acrescenta uma tarifa externa comum. O mercado comum também libera a circulação de pessoas, serviços e capitais.',
        temaId: tid('geopolitica'),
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
  // NOTÍCIAS (campos em camelCase: urlImagem / dataPublicacao)
  // Fatos e números conferidos nas fontes indicadas em "fonte".
  // Os textos são resumos próprios (não cópia das matérias).
  // Obs.: "resumo" tem limite de 255 caracteres no schema (validado abaixo).
  // Obs. 2: "conteudo" é longo; o campo precisa ser String sem @db.VarChar
  //         curto (no PostgreSQL, String do Prisma vira "text").
  // ---------------------------------------------------------------
  const noticias = [
    {
      titulo: 'Desmatamento na Amazônia e no Cerrado atinge o menor nível já registrado pelo Prodes',
      resumo: 'Taxa da Amazônia caiu 41,8% e chegou a 3.335 km², a menor desde 1988. No Cerrado, a queda foi de 23,8%, com 5.516 km², o menor valor da série iniciada em 2001.',
      conteudo: paragrafos(
        'O governo federal divulgou em 16 de outubro de 2026, a partir de dados do INPE, as taxas anuais de desmatamento da Amazônia e do Cerrado medidas pelo Prodes, sistema de monitoramento por satélite que considera o período de agosto de um ano a julho do ano seguinte. Entre agosto de 2025 e julho de 2026, a Amazônia perdeu 3.335 km² de floresta, contra 5.731 km² no ciclo anterior — uma redução de 41,8%. É o menor valor desde o início da série, em 1988; o recorde anterior era de 4.571 km², em 2012.',
        'A queda aconteceu nos principais estados do bioma. O Pará recuou de 2.064 km² para 1.130 km² (-45,3%), Mato Grosso de 1.593 km² para 849 km² (-46,7%) e o Amazonas de 979 km² para 525 km² (-46,4%). Roraima foi exceção e ficou praticamente estável. O número da Amazônia ainda é uma estimativa feita com imagens prioritárias; a taxa consolidada sai no primeiro semestre do ano seguinte.',
        'No Cerrado, o desmatamento somou 5.516,69 km², ante 7.235,27 km² no período anterior, queda de 23,8% e menor valor da série histórica iniciada em 2001. Mesmo assim, o bioma continua perdendo mais vegetação que a Amazônia em área absoluta. O Matopiba — região formada por Maranhão, Tocantins, Piauí e Bahia, principal fronteira agrícola do país — concentrou 74,3% de todo o desmatamento do Cerrado, com destaque para o Maranhão (1.718 km²) e o Tocantins (1.263 km²).',
        'O governo atribui o resultado à retomada dos planos de prevenção e controle do desmatamento (PPCDAm e PPCerrado), à fiscalização do Ibama, que emitiu mais de 25 mil autos de infração entre 2023 e 2026, à criação de unidades de conservação e terras indígenas e a incentivos econômicos, como juros menores no Plano Safra para produtores com Cadastro Ambiental Rural regular. Para a Geografia, os dados ajudam a discutir a relação entre expansão da fronteira agrícola, uso do território e políticas ambientais.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202610/brasil-anuncia-a-maior-queda-de-desmatamento-na-amazonia-e-no-cerrado-desde-1988',
      dataPublicacao: new Date('2026-10-16T17:15:00-03:00'),
    },
    {
      titulo: 'COP31 termina em Antália sem acordo político sobre combustíveis fósseis',
      resumo: 'Conferência do clima na Turquia se estendeu por mais de 44 horas e acabou sem a decisão final. Foi a primeira COP sem acordo político desde Copenhague, em 2009.',
      conteudo: paragrafos(
        'A 31ª Conferência das Nações Unidas sobre Mudança do Clima (COP31), realizada entre 9 e 22 de novembro de 2026 em Antália, na Turquia, terminou sem a aprovação da chamada decisão de capa — o documento político que orienta os compromissos dos países. A presidência da conferência coube ao ministro turco Murat Kurum, enquanto a condução das negociações ficou com o ministro australiano Chris Bowen, em um arranjo de presidência compartilhada entre os dois países.',
        'O principal impasse foi a ausência de menção ao abandono gradual de carvão, petróleo e gás no texto final apresentado pelas presidências. A União Europeia, o Panamá e outras delegações rejeitaram a proposta por considerá-la fraca. As negociações ultrapassaram o prazo em mais de 44 horas, tornando a COP31 a mais longa da história, e foi a primeira vez desde a COP15, em Copenhague (2009), que uma conferência terminou sem acordo político geral.',
        'Mesmo sem o texto principal, algumas decisões técnicas avançaram. Os países prorrogaram por mais três anos o programa de trabalho sobre transição justa, com previsão de criar um mecanismo específico na COP32, decidiram que o Fundo de Adaptação passará a servir exclusivamente ao Acordo de Paris e começaram a pôr em prática os 59 indicadores de adaptação aprovados em Belém, na COP30. Também foi lançado o segundo Balanço Global do Acordo de Paris. Fora da negociação formal, países que somam cerca de metade da economia mundial apoiaram a meta de 35% de eletrificação até 2035.',
        'Para o Brasil, que presidiu a COP30, o resultado foi frustrante: os mapas do caminho propostos em Belém para a transição dos combustíveis fósseis e para as florestas não foram incorporados. O episódio é útil para estudar geopolítica ambiental, o funcionamento das negociações por consenso na ONU e os conflitos de interesse entre países produtores de petróleo, nações vulneráveis à mudança do clima e grandes economias.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200',
      fonte: 'https://www.oliberal.com/mundo/cop31-termina-sem-acordo-e-deixa-de-fora-proposta-defendida-em-belem-1.1197009',
      dataPublicacao: new Date('2026-11-22T12:00:00-03:00'),
    },
    {
      titulo: 'Três em cada quatro municípios brasileiros sofreram impactos ambientais em dois anos, aponta IBGE',
      resumo: 'A Munic mostra que 74,3% das cidades registraram secas, alagamentos ou deslizamentos nos 24 meses anteriores à pesquisa, ante 66,2% em 2020.',
      conteudo: paragrafos(
        'A Pesquisa de Informações Básicas Municipais (Munic), divulgada pelo IBGE em 11 de novembro de 2026, mostrou que 4.140 dos 5.571 municípios brasileiros (74,3%) sofreram algum impacto ambiental nos 24 meses anteriores à coleta de dados de 2025. Na edição anterior, de 2020, esse percentual era de 66,2%. Apenas 629 cidades (11,3%) não registraram impactos em nenhum dos dois levantamentos.',
        'A seca foi o problema mais abrangente: atingiu 3.289 municípios, ou 59% do total, contra 53,4% em 2020. Os alagamentos cresceram ainda mais, passando de 35,8% para 49,5% das cidades (2.760 municípios). Os deslizamentos de terra, antes relatados por 17,1% das prefeituras, chegaram a 25,2%.',
        'A preparação das prefeituras, porém, avança devagar. Cerca de metade dos municípios (2.793) tem ao menos um instrumento de planejamento urbano e gerenciamento de riscos, e 55,4% possuem plano diretor. Na agenda climática, só 10,1% contam com legislação ou instrumento de adaptação à mudança do clima, 11,5% têm iniciativas para reduzir emissões e apenas 151 cidades (2,7%) monitoram suas emissões de gases de efeito estufa.',
        'Os dados reforçam conteúdos centrais de Geografia urbana e ambiental: a ocupação de áreas de risco, a impermeabilização do solo, a retirada de vegetação e a falta de planejamento ampliam os efeitos de eventos extremos, cada vez mais frequentes com o aquecimento global. Medidas como sistemas de alerta, drenagem, arborização e ordenamento territorial são apontadas como essenciais para reduzir a vulnerabilidade das cidades.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=1200',
      fonte: 'https://www.canalrural.com.br/politica/ibge-diz-que-743-dos-municipios-registraram-impactos-ambientais-em-dois-anos/',
      dataPublicacao: new Date('2026-11-11T10:00:00-03:00'),
    },
    {
      titulo: 'Conab prevê nova safra recorde de 366,1 milhões de toneladas de grãos em 2026/27',
      resumo: 'Segundo levantamento da Conab projeta alta da produção puxada por soja e milho, mas El Niño, chuvas irregulares e calor mantêm a cautela no campo.',
      conteudo: paragrafos(
        'A Companhia Nacional de Abastecimento (Conab) divulgou em 13 de novembro de 2026 o segundo levantamento da safra 2026/27, que está em fase de plantio. A estimativa é de 366,1 milhões de toneladas de grãos, novo recorde e cerca de 1,3% acima da temporada anterior. A área cultivada deve chegar a 85,3 milhões de hectares, 1,9 milhão a mais que em 2025/26, enquanto a produtividade média nacional foi estimada em 4.290 kg por hectare, um pouco abaixo do ciclo passado.',
        'A soja continua sendo o carro-chefe: são esperados 181,6 milhões de toneladas em 49,3 milhões de hectares. Até a primeira semana de novembro, 66,8% da área nacional já estava semeada, com Mato Grosso praticamente concluído. O milho deve somar 148 milhões de toneladas nas três safras, com área 4,9% maior. Já as culturas de inverno tiveram um ano difícil: a produção de trigo caiu 33,2%, para 5,3 milhões de toneladas, por causa da redução de área e do clima desfavorável no Paraná e no Rio Grande do Sul.',
        'A Conab destaca que chuvas irregulares, temperaturas elevadas em outubro e os efeitos do El Niño no início do ciclo mantêm a cautela quanto ao potencial da soja. No mercado externo, a previsão de exportação de milho foi revisada para baixo, refletindo a grande safra dos Estados Unidos, o ganho de mercado da Argentina e a menor demanda chinesa.',
        'Os números ajudam a entender o peso do agronegócio na economia brasileira e sua dependência do clima, além de temas como a expansão da fronteira agrícola no Centro-Oeste e no Matopiba, a especialização em commodities para exportação e as relações entre produção agrícola, mercado internacional e meio ambiente.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202611/nova-estimativa-da-conab-para-safra-de-graos-2026-27-e-de-366-1-milhoes-de-toneladas',
      dataPublicacao: new Date('2026-11-13T09:00:00-03:00'),
    },
    {
      titulo: 'Brasil aprova Mapa do Caminho para interromper e reverter o desmatamento até 2030',
      resumo: 'Plano federal reúne quatro frentes de ação contra o desmatamento e a degradação florestal e foi levado pelo Brasil às negociações da COP31.',
      conteudo: paragrafos(
        'O governo federal aprovou, em 6 de novembro de 2026, o Mapa do Caminho brasileiro para interromper e reverter o desmatamento e a degradação florestal até 2030. O documento organiza a estratégia nacional em quatro frentes de atuação e reúne medidas como ampliação do financiamento, assistência técnica, acesso a mercados para produtos sustentáveis, restauração de áreas degradadas e combate ao desmatamento ilegal e aos incêndios.',
        'O plano parte da experiência acumulada com os Planos de Prevenção e Controle do Desmatamento nos biomas, como o PPCDAm (Amazônia) e o PPCerrado. Segundo dados apresentados pelo governo, o desmatamento anual caiu 71,2% na Amazônia Legal e 48,4% no Cerrado entre 2022 e 2026. Na mesma reunião, foram aprovados documentos sobre transparência das emissões de gases de efeito estufa e sobre o acompanhamento do Plano Clima.',
        'A iniciativa dialoga com o compromisso internacional, firmado na COP28, em Dubai, de zerar o desmatamento até 2030, e com o mapa do caminho global proposto pela presidência brasileira da COP30, em Belém. O Brasil levou o plano nacional às negociações da COP31, em Antália, como exemplo de política pública para florestas.',
        'O tema permite relacionar políticas públicas, ordenamento territorial, conservação ambiental e desenvolvimento econômico, mostrando que o controle do desmatamento depende tanto de fiscalização quanto de incentivos à produção sustentável no campo.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202611/governo-federal-aprova-mapa-do-caminho-brasileiro-para-interromper-e-reverter-o-desmatamento-e-a-degradacao-florestal-ate-2030-1',
      dataPublicacao: new Date('2026-11-06T12:47:00-03:00'),
    },
    {
      titulo: 'El Niño muito forte deve trazer chuva intensa ao Sul e seca ao centro-norte até 2027',
      resumo: 'Painel El Niño do Inmet prevê fenômeno entre os mais intensos desde 1950, com cheias no Sul, seca no Norte e Nordeste e calor acima da média em quase todo o país.',
      conteudo: paragrafos(
        'O Painel El Niño, elaborado pelo Instituto Nacional de Meteorologia (Inmet) com Inpe, ANA, Cemaden, Serviço Geológico do Brasil, Defesa Civil Nacional e Censipam, informou no fim de setembro de 2026 que o fenômeno deve atingir intensidade muito forte, com probabilidade superior a 95%. As anomalias de temperatura da superfície do mar no Pacífico Equatorial passaram de 2 °C, e o evento pode estar entre os mais intensos desde 1950. O pico é esperado entre outubro e dezembro, e o El Niño deve persistir pelo menos até o primeiro trimestre de 2027.',
        'Os impactos no Brasil são opostos entre Norte e Sul. No Sul, a previsão é de chuva acima da média e risco de cheias; inundações já atingiram o Vale do Taquari e o rio Caí, no Rio Grande do Sul, e municípios de Santa Catarina, e o Serviço Geológico do Brasil emitiu mais de 190 boletins de alerta hidrológico para a região em 2026. No centro-norte, a combinação de pouca chuva e calor aumenta o risco de seca e de incêndios.',
        'Na Região Norte, a seca se intensificou em Roraima, no Acre e no Amazonas, com rios Branco e Negro em níveis baixos, prejuízos à navegação e dificuldade de captação de água. No Nordeste, 16% da região estava em seca grave. Dados do Cemaden mostraram que, em apenas um mês, os municípios em seca extrema passaram de 4 para 24. As temperaturas devem ficar acima da média em grande parte do país.',
        'Na agricultura, a umidade extra pode favorecer o milho no Sul, mas o excesso de chuva prejudica o trigo e atrasa o plantio de soja e arroz; já no centro-norte, a seca ameaça soja, café e rebanhos do semiárido. O fenômeno é um ótimo exemplo de como a dinâmica oceano-atmosfera influencia o tempo, o clima e a economia em diferentes regiões.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200',
      fonte: 'https://revistacultivar.com.br/index.php/noticias/el-nino-traz-extremos-de-chuva-e-seca-no-brasil',
      dataPublicacao: new Date('2026-09-30T16:29:00-03:00'),
    },
    {
      titulo: 'População do Brasil chega a 214,2 milhões e reduz o ritmo de crescimento',
      resumo: 'Estimativa do IBGE mostra crescimento de apenas 0,37% em um ano. Projeções indicam que a população deve parar de crescer no início da década de 2040.',
      conteudo: paragrafos(
        'O IBGE publicou no Diário Oficial da União, em 28 de agosto de 2026, as estimativas de população dos municípios brasileiros. O país chegou a 214,2 milhões de habitantes em 1º de julho de 2026, com crescimento de apenas 0,37% em relação a 2025 — ritmo ainda menor que o do período anterior (0,39%).',
        'São Paulo segue como a cidade mais populosa, com 11,9 milhões de habitantes, seguida por Rio de Janeiro (6,7 milhões), Brasília (3 milhões), Fortaleza (2,58 milhões) e Salvador (2,56 milhões). Juntas, essas cinco capitais concentram cerca de 12,5% da população do país. Entre os estados, os menos populosos são Roraima, Amapá e Acre, todos com menos de 900 mil habitantes.',
        'As projeções do IBGE indicam que a população brasileira deve continuar crescendo cada vez mais devagar até atingir o pico de cerca de 220,4 milhões de pessoas em 2041 e, a partir daí, começar a diminuir. A desaceleração resulta da queda da fecundidade, que hoje está abaixo do nível de reposição.',
        'O dado é um retrato da fase avançada da transição demográfica no Brasil: menos nascimentos, maior expectativa de vida e envelhecimento da população. Essas mudanças afetam o planejamento de escolas, hospitais, transporte, previdência e mercado de trabalho, e as estimativas também são usadas para dividir recursos como o Fundo de Participação dos Municípios.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200',
      fonte: 'https://www.gazetadopovo.com.br/brasil/brasil-chega-a-2142-milhoes-de-habitantes-e-reduz-ritmo-de-crescimento/',
      dataPublicacao: new Date('2026-08-28T12:00:00-03:00'),
    },
    {
      titulo: 'Brasil envelhece: idosos já são 16,6% da população, mostra Pnad',
      resumo: 'Pnad Contínua 2025 indica que o número de pessoas com 60 anos ou mais cresceu quase 59% desde 2012, enquanto a fatia de jovens encolheu.',
      conteudo: paragrafos(
        'Dados da Pnad Contínua divulgados pelo IBGE em 17 de abril de 2026 confirmam a aceleração do envelhecimento da população brasileira. Em 2025, o país tinha 212,7 milhões de habitantes, e as pessoas com 60 anos ou mais já representavam 16,6% do total, contra 11,3% em 2012. Em números absolutos, a população idosa cresceu 58,7% em 13 anos.',
        'No sentido oposto, a participação dos jovens caiu: as pessoas com menos de 30 anos, que eram quase metade da população em 2012 (49,9%), passaram a 41,4% em 2025. O crescimento populacional anual se mantém abaixo de 0,6% desde 2021, e as mulheres são maioria (51,2%).',
        'O envelhecimento também muda os arranjos familiares. Os domicílios com apenas um morador passaram de 12,2% para 19,7% do total. Entre os homens que vivem sozinhos, a maioria tem de 30 a 59 anos; entre as mulheres, a maioria tem 60 anos ou mais, reflexo da maior expectativa de vida feminina.',
        'As diferenças regionais são marcantes: Norte e Nordeste têm a maior proporção de crianças, enquanto Sudeste e Sul têm a maior fatia de idosos (18,1% em cada). O quadro é típico de um país em fase avançada da transição demográfica e reforça a importância de interpretar pirâmides etárias e de planejar políticas de saúde, previdência, mobilidade e acessibilidade.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1200',
      fonte: 'https://agenciabrasil.ebc.com.br/geral/noticia/2026-04/populacao-no-brasil-cresce-em-ritmo-menor-e-esta-envelhecendo',
      dataPublicacao: new Date('2026-04-17T10:01:00-03:00'),
    },
    {
      titulo: 'Deslocamento forçado no mundo cai pela primeira vez em uma década, mas segue em 117,8 milhões',
      resumo: 'Relatório Tendências Globais do ACNUR mostra queda puxada por retornos ao Afeganistão, Sudão e Síria. No Brasil, os pedidos de asilo cresceram 11% em 2025.',
      conteudo: paragrafos(
        'O Alto Comissariado das Nações Unidas para Refugiados (ACNUR) divulgou em 11 de junho de 2026 o relatório Tendências Globais, segundo o qual 117,8 milhões de pessoas estavam deslocadas à força no fim de 2025 por guerras, violência, perseguição e violações de direitos humanos. É a primeira redução em dez anos — no ano anterior, o total superava 123 milhões —, mas o número continua entre os mais altos já registrados.',
        'O número de refugiados caiu 3%, para 41,6 milhões, e a maior parte dos deslocados permanece dentro do próprio país. A queda se explica sobretudo pelos retornos: 14,7 milhões de pessoas voltaram às suas regiões ou países de origem em 2025, sendo 4,4 milhões de refugiados e 10,3 milhões de deslocados internos, com destaque para Afeganistão, Sudão e Síria. O ACNUR alerta, porém, que muitos desses retornos não foram voluntários. Ao mesmo tempo, 5,4 milhões de pessoas cruzaram fronteiras para fugir da violência.',
        'As Américas somam 22,8 milhões de deslocados, com origens como Venezuela, Haiti, Colômbia, Nicarágua e o norte da América Central. A Colômbia é o país que mais acolhe pessoas que precisam de proteção internacional no mundo (2,8 milhões), e 97% dos venezuelanos deslocados estão na própria América Latina e no Caribe. No Brasil, os pedidos de asilo aumentaram 11% em relação a 2024.',
        'O relatório ajuda a estudar os fluxos migratórios contemporâneos, a diferença entre refugiados e deslocados internos e o papel de conflitos, crises políticas e desastres ambientais nas migrações, além do impacto da redução do financiamento humanitário internacional.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200',
      fonte: 'https://brasil.un.org/pt-br/317124-brasil-pedidos-de-asilo-aumentam-11-em-2025',
      dataPublicacao: new Date('2026-06-11T10:00:00-03:00'),
    },
    {
      titulo: 'Acordo Mercosul-União Europeia entra em vigor após 26 anos de negociação',
      resumo: 'Parte comercial do tratado passa a valer de forma provisória em 1º de maio de 2026, criando uma das maiores áreas de livre comércio do mundo.',
      conteudo: paragrafos(
        'Depois de 26 anos de negociações, a parte comercial do acordo entre o Mercosul e a União Europeia entrou em vigor de forma provisória em 1º de maio de 2026. Os países da UE aprovaram o texto em 9 de janeiro, o acordo foi assinado em janeiro em Assunção, no Paraguai, o Congresso Nacional o promulgou em 17 de março e o presidente Lula assinou o decreto que oficializou sua validade em 28 de abril.',
        'Juntos, os dois blocos reúnem cerca de 718 milhões de pessoas e um PIB de aproximadamente US$ 22,4 trilhões. Segundo estimativa da Confederação Nacional da Indústria, mais de 80% das exportações brasileiras para a Europa passam a ter tarifa zero de imediato, com destaque para máquinas e equipamentos, alimentos, metalurgia, materiais elétricos e produtos químicos. Com a UE, os países com os quais o Brasil tem acordos comerciais passam a representar mais de um terço das importações mundiais.',
        'Nem todas as tarifas caem de uma vez. Para setores sensíveis, a redução será gradual, com prazos de até 10 anos na União Europeia e até 15 anos no Mercosul — e, em alguns casos, até 30 anos. A distribuição de cotas de exportação entre os países do Mercosul ainda será definida. Na Europa, o Parlamento Europeu enviou o texto ao Tribunal de Justiça da UE, e a análise pode levar até dois anos antes da aprovação definitiva.',
        'O acordo é um exemplo atual de bloco econômico e de integração regional, útil para discutir a diferença entre zona de livre comércio e mercado comum, a posição do Brasil na divisão internacional do trabalho e os debates sobre ganhos para o agronegócio e riscos para setores industriais e agrícolas europeus.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200',
      fonte: 'https://agenciabrasil.ebc.com.br/economia/noticia/2026-04/acordo-mercosul-ue-entra-em-vigor-nesta-sexta-apos-26-anos/',
      dataPublicacao: new Date('2026-05-01T07:00:00-03:00'),
    },
    {
      titulo: 'Desmatamento no Brasil cai 20,6% em 2025 e fica abaixo de 1 milhão de hectares',
      resumo: 'Relatório Anual do Desmatamento do MapBiomas registrou 984.794 hectares perdidos em 2025. Todos os biomas tiveram queda, mas o ritmo ainda é de 112 hectares por hora.',
      conteudo: paragrafos(
        'O Relatório Anual do Desmatamento no Brasil (RAD2025), divulgado pelo MapBiomas em 27 de maio de 2026, mostrou que o país perdeu 984.794 hectares de vegetação nativa em 2025, uma redução de 20,6% em relação a 2024. Foi a primeira vez desde 2019 que o total anual ficou abaixo de 1 milhão de hectares, e todos os biomas registraram queda — a maior redução proporcional ocorreu no Pantanal.',
        'Apesar do avanço, o ritmo ainda é alto: em média, 2.698 hectares foram desmatados por dia, o equivalente a 112 hectares por hora. A Amazônia perdeu 289.478 hectares (queda de 23,5%), cerca de 792 hectares por dia, enquanto o Cerrado desmatou em média 1.482 hectares diários. Juntos, os dois biomas responderam por mais de 84% de toda a área desmatada no país.',
        'Maranhão, Tocantins, Piauí, Bahia e Mato Grosso formaram o grupo de estados com maior área desmatada, e o município de Canto do Buriti (PI) liderou o ranking, com mais de 20 mil hectares. A expansão da agropecuária foi responsável por 99% da vegetação nativa perdida em 2025. Entre 2019 e 2025, o Brasil acumulou 10,9 milhões de hectares desmatados, área maior que o estado de Pernambuco.',
        'Unidades de conservação e terras indígenas continuam sendo as áreas mais preservadas, embora não estejam livres de pressão. O relatório também identificou indícios de irregularidade na grande maioria dos alertas validados. Os dados permitem comparar biomas, discutir a fronteira agrícola no Matopiba e entender a importância do monitoramento por satélite.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1200',
      fonte: 'https://www.canalrural.com.br/diversos/desmatamento-no-brasil-cai-206-em-2025-e-fica-abaixo-de-1-milhao-de-hectares/',
      dataPublicacao: new Date('2026-05-27T08:00:00-03:00'),
    },
    {
      titulo: 'Censo mostra que quase 20% dos moradores de favelas vivem em ruas onde carros não passam',
      resumo: 'Levantamento do IBGE sobre o entorno dos domicílios revela grandes diferenças de pavimentação, drenagem, iluminação e transporte entre favelas e o restante das cidades.',
      conteudo: paragrafos(
        'O IBGE divulgou em 5 de dezembro de 2025, em Salvador, os resultados do Censo 2022 sobre as características urbanísticas do entorno dos domicílios em favelas e comunidades urbanas. O Brasil tem cerca de 12,3 mil favelas e comunidades urbanas, distribuídas por 656 municípios, onde vivem mais de 16 milhões de pessoas — cerca de 8% da população do país.',
        'O estudo mostrou que 19,2% dos moradores dessas áreas vivem em vias acessíveis apenas a pé, de bicicleta ou de moto, o que dificulta até a chegada de ambulâncias. Fora das favelas, essa proporção é de apenas 1,4%. Só 5,2% dos moradores de favelas têm ponto de ônibus ou van na rua de casa, contra 12,1% no restante das cidades.',
        'A diferença aparece também na infraestrutura. Nas favelas, 78,3% dos moradores vivem em ruas pavimentadas (91,8% fora delas), apenas 45,4% têm bueiro ou boca de lobo na via (61,8% fora) e 91,1% contam com iluminação pública (98,5% fora). A arborização também é bem menor: 35,4% dos moradores de favelas vivem em ruas arborizadas, contra 69% nas demais áreas.',
        'Os números são um retrato concreto da segregação socioespacial nas cidades brasileiras. A falta de drenagem e de pavimentação aumenta o risco de alagamentos e deslizamentos, e a pouca arborização intensifica as ilhas de calor. O tema ajuda a relacionar urbanização acelerada, desigualdade de renda e direito à cidade.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202512/quase-20-dos-moradores-de-favelas-viviam-em-ruas-sem-acesso-a-carros-onibus-e-caminhoes',
      dataPublicacao: new Date('2025-12-05T10:00:00-03:00'),
    },
    {
      titulo: 'Expectativa de vida no Brasil chega a 76,9 anos e bate recorde histórico',
      resumo: 'Tábuas de Mortalidade do IBGE mostram ganho de 3,1 meses em relação a 2024. Mulheres vivem, em média, 80,1 anos e homens, 73,5 anos.',
      conteudo: paragrafos(
        'O IBGE divulgou em 27 de novembro de 2026 as Tábuas Completas de Mortalidade de 2025. A expectativa de vida ao nascer da população brasileira chegou a 76,9 anos, 3,1 meses a mais que em 2024 (76,6 anos) e o maior valor de toda a série histórica. O avanço consolida a recuperação dos indicadores de mortalidade depois dos impactos da pandemia de covid-19.',
        'A diferença entre os sexos continua grande: as mulheres têm expectativa de vida de 80,1 anos, e os homens, de 73,5 anos — uma distância de 6,6 anos, igual à do ano anterior. Parte dessa diferença está ligada à chamada sobremortalidade masculina entre jovens adultos: na faixa de 20 a 24 anos, um homem tinha 4,1 vezes mais chance de morrer antes dos 25 anos do que uma mulher da mesma idade, principalmente por causas externas, como violência e acidentes.',
        'A comparação histórica mostra a profundidade da transição demográfica brasileira. Em 1940, a expectativa de vida ao nascer era de apenas 45,5 anos, o que significa um ganho de 31,4 anos em pouco mais de oito décadas. A mortalidade infantil caiu de 146,6 para 12 óbitos por mil nascidos vivos no período, uma redução de 91,8%, resultado de melhorias em saneamento, vacinação, atenção básica à saúde e escolaridade.',
        'A longevidade também cresceu nas idades mais avançadas. Quem chegava aos 60 anos em 2025 podia esperar viver, em média, mais 22,7 anos (eram 13,2 em 1940), e de cada mil pessoas que chegam aos 60, 629 devem alcançar os 80 anos. As tábuas são usadas no cálculo do fator previdenciário das aposentadorias do INSS e ajudam a entender o envelhecimento da população e seus impactos sobre saúde, previdência e mercado de trabalho.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1200',
      fonte: 'https://agenciagov.ebc.com.br/noticias/202611/expectativa-de-vida-no-brasil-alcanca-76-9-anos-e-bate-recorde-historico',
      dataPublicacao: new Date('2026-11-27T11:39:00-03:00'),
    },
    {
      titulo: 'Temporais atingem 46 municípios e deixam quase 20 mil desalojados no Rio Grande do Sul',
      resumo: 'Chuvas e vendavais desde 20 de novembro afetaram mais de 25 mil gaúchos. Tupanciretã teve cinco mortes e quase 7,8 mil casas destelhadas e está em calamidade pública.',
      conteudo: paragrafos(
        'Uma sequência de temporais que começou na sexta-feira, 20 de novembro de 2026, atingiu 46 municípios do Rio Grande do Sul, segundo balanço da Defesa Civil estadual divulgado em 22 de novembro. Ao todo, 25.212 pessoas foram afetadas, das quais 19.854 ficaram desalojadas — ou seja, precisaram deixar suas casas e foram acolhidas por parentes ou amigos — e 48 ficaram desabrigadas, dependendo de abrigos públicos. Houve 265 feridos e cinco mortes confirmadas.',
        'O vendaval foi o principal causador de danos: 7.973 casas ficaram destelhadas no estado, além de 682 imóveis danificados. Também foram atingidos 29 estabelecimentos de ensino, três unidades de saúde e prédios públicos. O município mais afetado foi Tupanciretã, no centro do estado, onde quase 7,8 mil casas perderam o telhado e foram registradas as cinco mortes. O governo federal reconheceu estado de calamidade pública na cidade, o que libera recursos e ações específicas para desastres.',
        'Outras cidades também tiveram estragos importantes, como São Domingos do Sul, Lagoa Vermelha e Jari, e novos municípios do noroeste gaúcho entraram na lista de atingidos ao longo do fim de semana, como Porto Xavier, Santo Cristo e Três de Maio.',
        'O episódio ocorre em um ano marcado por um El Niño muito forte, fenômeno que historicamente aumenta a frequência de chuvas intensas e temporais no Sul do Brasil durante a primavera, e dois anos depois das enchentes históricas de 2024 no estado. O tema permite discutir eventos extremos, a diferença entre desalojados e desabrigados, o papel da Defesa Civil e a importância de construções e cidades mais preparadas para o clima.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=1200',
      fonte: 'https://www.diariodepernambuco.com.br/brasil/2026/11/11729712-temporais-atingem-46-municipios-e-mais-de-25-mil-pessoas-no-rio-grande-do-sul.html',
      dataPublicacao: new Date('2026-11-22T20:32:00-03:00'),
    },
    {
      titulo: 'Focos de incêndio no Pará aumentam 142% em 2026 e dezenas de municípios decretam emergência',
      resumo: 'Inpe registrou mais de 30 mil focos no estado até meados de novembro, com média de 94 por dia. Altamira e São Félix do Xingu lideram o ranking.',
      conteudo: paragrafos(
        'O Pará registrou 30.015 focos de incêndio entre 1º de janeiro e 14 de novembro de 2026, segundo dados do Programa Queimadas, do Inpe. O número é 142% maior que o do mesmo período de 2025, quando foram contabilizados 12.388 focos, e corresponde a uma média de 94 focos por dia. Vale lembrar que um mesmo incêndio pode gerar mais de uma detecção pelo satélite.',
        'Os municípios com mais focos foram Altamira (2.153), São Félix do Xingu (1.910), Portel (1.591), Itaituba (1.399) e Uruará (1.341), todos localizados em áreas de expansão da fronteira agropecuária e de pressão sobre a floresta. O fogo também ameaçou terras indígenas na região de Alter do Chão, em Santarém, e atingiu a comunidade quilombola de Caldeirão, em Salvaterra, no Marajó.',
        'Diante da situação, o governo estadual declarou emergência ambiental e climática em todo o território paraense por causa da estiagem, e o governo federal reconheceu situação de emergência em 61 municípios em 15 de novembro, além de outros 50 que já estavam nessa condição. O combate envolve mais de 600 profissionais do Ministério do Meio Ambiente, helicópteros, aeronaves de grande porte e um avião KC-390 da Força Aérea, que lançou 20 mil litros de água perto de Santarém.',
        'A seca intensa no centro-norte do país, associada ao El Niño, deixa a vegetação mais seca e facilita a propagação do fogo, mas especialistas lembram que a maioria dos incêndios na Amazônia tem origem humana, ligada ao uso do fogo para limpar pastos e áreas desmatadas. A fumaça compromete a qualidade do ar e a saúde da população, tornando o tema um bom exemplo da relação entre clima, uso da terra e problemas ambientais.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200',
      fonte: 'https://www.oliberal.com/para/focos-de-incendio-no-para-aumentam-142-em-2026-aponta-inpe-1.1194643',
      dataPublicacao: new Date('2026-11-16T12:00:00-03:00'),
    },
    {
      titulo: 'Cúpula do BRICS em Nova Délhi defende reforma da ONU e mais comércio em moedas locais',
      resumo: 'Declaração de Nova Délhi, aprovada por unanimidade pelos 11 membros, pede reforma do Conselho de Segurança, critica tarifas unilaterais e cria uma bolsa de grãos do bloco.',
      conteudo: paragrafos(
        'Os líderes dos países do BRICS se reuniram em 12 e 13 de setembro de 2026, em Nova Délhi, na Índia, para a 18ª Cúpula do grupo, que marcou os 20 anos do bloco. Sob a presidência indiana e com o tema "Construindo Resiliência, Inovação, Cooperação e Sustentabilidade", o encontro reuniu os 11 membros e dez países parceiros e terminou com a aprovação, por unanimidade, da Declaração de Nova Délhi.',
        'Hoje o BRICS é formado por Brasil, Rússia, Índia, China, África do Sul, Arábia Saudita, Egito, Emirados Árabes Unidos, Etiópia, Indonésia e Irã. Juntos, esses países respondem por cerca de 39% da economia mundial, 48,5% da população do planeta e 23% do comércio global, o que mostra o peso crescente do Sul Global na ordem multipolar.',
        'A declaração defende uma reforma ampla da ONU, incluindo o Conselho de Segurança, para torná-lo mais representativo dos países em desenvolvimento, e China e Rússia reiteraram apoio a um papel maior de Brasil e Índia no órgão. O texto também pede a reforma da Organização Mundial do Comércio, critica medidas tarifárias unilaterais, defende a ampliação dos pagamentos em moedas locais e a interoperabilidade de sistemas de pagamento entre os países, propõe fortalecer o Novo Banco de Desenvolvimento (o "Banco do BRICS") e cria uma plataforma de comercialização de grãos, a BRICS Grain Exchange.',
        'O documento ainda reafirma a Agenda 2030 da ONU, coloca o combate à pobreza e às desigualdades como prioridade e expressa preocupação com as tensões no Oriente Médio. O tema é útil para estudar geopolítica contemporânea, blocos e alianças internacionais, a disputa por influência entre potências e o debate sobre a governança global.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200',
      fonte: 'https://www.acessa.com/mundo/2026/09/339867-brics-declaracao-final-reforca-defesa-de-reforma-da-governanca-global.html',
      dataPublicacao: new Date('2026-09-16T12:00:00-03:00'),
    },
    {
      titulo: 'Duplo terremoto de magnitudes 7,2 e 7,5 provoca a maior tragédia natural da Venezuela em um século',
      resumo: 'Dois sismos com 39 segundos de intervalo atingiram o centro-norte venezuelano em 24 de junho. Balanço oficial passou de 2.900 mortos, com La Guaira como área mais atingida.',
      conteudo: paragrafos(
        'Na noite de 24 de junho de 2026, a Venezuela foi atingida por um raro "duplo terremoto": um primeiro tremor de magnitude 7,2, seguido apenas 39 segundos depois por outro ainda mais forte, de magnitude 7,5, na mesma região do centro-norte do país. Segundo o Serviço Geológico dos Estados Unidos (USGS), foram os sismos mais fortes no país desde 1900. Alertas de tsunami chegaram a ser emitidos para o Caribe, mas foram cancelados pouco depois.',
        'O estado de La Guaira, no litoral próximo a Caracas, foi o mais atingido, com prédios desabados em cidades como Catia La Mar e Caraballeda; também houve danos em Caracas e em Valência. Dez dias após a tragédia, o balanço oficial já passava de 2.900 mortos, com mais de 12 mil feridos, cerca de 190 edifícios totalmente colapsados e mais de 15 mil pessoas sem casa vivendo em acampamentos provisórios. Organizações independentes alertaram que os números oficiais podem estar subestimados.',
        'O resgate mobilizou milhares de socorristas venezuelanos e equipes internacionais de cerca de 20 países, incluindo o Brasil, além de hospitais de campanha e cães farejadores. Foi o desastre mais mortal da Venezuela no último século, e mais de 900 réplicas foram registradas nos dias seguintes.',
        'O norte da Venezuela fica na zona de contato entre as placas tectônicas do Caribe e Sul-Americana, que se deslocam lateralmente uma em relação à outra ao longo de grandes falhas. O acúmulo e a liberação repentina dessa energia explicam os terremotos na região. O caso ajuda a entender por que o Brasil, situado no interior da Placa Sul-Americana, tem baixa atividade sísmica, e mostra como a vulnerabilidade das construções e a densidade populacional determinam o tamanho de uma tragédia.'
      ),
      urlImagem: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200',
      fonte: 'https://www.telemundo.com/noticias/noticias-telemundo/internacional/live-blog/terremotos-en-venezuela-a-10-dias-de-los-sismos-que-dejan-2645-muertos-rcna352949',
      dataPublicacao: new Date('2026-07-04T12:00:00-03:00'),
    },
  ];

  for (const n of noticias) {
    validar(n.resumo.length <= 255, `resumo da notícia "${n.titulo}" tem ${n.resumo.length} caracteres (máx. 255)`);
    validar(/^https:\/\//.test(n.fonte), `fonte inválida na notícia "${n.titulo}"`);
    validar(!Number.isNaN(n.dataPublicacao.getTime()), `data inválida na notícia "${n.titulo}"`);
  }
  await prisma.noticia.createMany({ data: noticias });

  // ---------------------------------------------------------------
  // CARREIRAS (novo model)
  // ---------------------------------------------------------------
  const carreiras = [
    {
      nome: 'Geógrafo',
      descricao: 'Estuda a organização do espaço, a relação entre sociedade e natureza e as dinâmicas territoriais. Atua em planejamento urbano e regional, consultoria ambiental, órgãos públicos (como IBGE e secretarias de meio ambiente), pesquisa e ensino. A profissão de bacharel é regulamentada pela Lei nº 6.664/1979, com registro no sistema CONFEA/CREA.',
      cursosRelacionados: ['Geografia (Bacharelado)', 'Geografia (Licenciatura)'],
      habilidades: ['Análise espacial', 'Cartografia', 'Pesquisa de campo', 'Interpretação de dados'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Geoprocessamento e Sensoriamento Remoto',
      descricao: 'Trabalha com sistemas de informação geográfica (SIG), imagens de satélite e mapeamento para apoiar decisões em meio ambiente, agricultura de precisão, logística, mineração e urbanismo. É a área por trás de sistemas como o Prodes e o Deter, do INPE, e de plataformas como o MapBiomas.',
      cursosRelacionados: ['Geografia', 'Engenharia Cartográfica e de Agrimensura', 'Engenharia Ambiental', 'Ciência da Computação'],
      habilidades: ['SIG (QGIS/ArcGIS)', 'Sensoriamento remoto', 'Banco de dados espaciais (PostGIS)', 'Programação (Python)'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Urbanista e Planejador Urbano',
      descricao: 'Planeja o uso do solo, a mobilidade, a habitação, a infraestrutura e o desenvolvimento das cidades, elaborando planos diretores e projetos que buscam reduzir desigualdades e riscos urbanos, como enchentes e deslizamentos.',
      cursosRelacionados: ['Arquitetura e Urbanismo', 'Geografia', 'Engenharia Civil', 'Gestão Pública'],
      habilidades: ['Planejamento territorial', 'Legislação urbanística (Estatuto da Cidade)', 'Análise de dados urbanos', 'Visão sistêmica'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Analista Ambiental',
      descricao: 'Avalia impactos ambientais, acompanha licenciamentos, monitora recursos naturais e propõe ações de conservação e uso sustentável. Atua em empresas, consultorias e órgãos como Ibama, ICMBio e secretarias estaduais e municipais de meio ambiente.',
      cursosRelacionados: ['Engenharia Ambiental', 'Ciências Biológicas', 'Geografia', 'Gestão Ambiental'],
      habilidades: ['Legislação ambiental', 'Diagnóstico ambiental', 'Elaboração de relatórios (EIA/RIMA)', 'Monitoramento de indicadores'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Meteorologista e Climatologista',
      descricao: 'Analisa dados atmosféricos para produzir previsões do tempo, estudos climáticos e alertas de eventos extremos, como os boletins do Painel El Niño. Atua em institutos como Inmet, Inpe e Cemaden, na aviação, no agronegócio e no setor de energia.',
      cursosRelacionados: ['Meteorologia', 'Geografia', 'Física', 'Ciências Atmosféricas'],
      habilidades: ['Análise de dados climáticos', 'Modelagem numérica', 'Estatística', 'Programação (Python/R)'],
      salarioMedio: 'Varia conforme região, experiência e setor de atuação',
    },
    {
      nome: 'Desenvolvedor de Software',
      descricao: 'Projeta, desenvolve e mantém sistemas, aplicativos e sites, podendo atuar em diversas áreas, inclusive com dados geográficos, mapas interativos e plataformas educacionais.',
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