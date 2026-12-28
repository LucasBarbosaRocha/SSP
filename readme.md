# Problema da Seleção das Subcadeias Específicas - SSP (Specific Substring Problem)

Implementações em C++ do meu trabalho de mestrado em Ciência da Computação (FACOM/UFMS, 2020): dois algoritmos exatos, duas heurísticas e uma versão paralela com MPI.

O problema aparece na busca por marcadores genéticos: trechos presentes em um conjunto de sequências de DNA e suficientemente diferentes de tudo o que existe em outro conjunto. Um exemplo é comparar o metagenoma de um tecido saudável com o de um tecido com câncer.

| Programa | Pasta | Abordagem | Tempo (duas sequências de comprimento _n_) |
|---|---|---|---|
| `khammingDiference1` (FB) | `Exato` | Força bruta | O(n³) |
| `khammingDiference2` (KHD) | `Exato` | Baseado no algoritmo de Maaß | O(n²) |
| `khammingDiference2H1` (H1) | `Heuristica` | Exato em algumas posições, probabilidade nas demais | O(T · log n + P(n, k) + n) |
| `khammingDiference2H2` (H2) | `Heuristica` | Exato em algumas posições, interpolação por reta nas demais | O(T · log n + n) |
| `khammingDiference2H2-P` (H2-P) | `Paralelo` | H2 com as sequências de A divididas entre processos MPI | ver a dissertação |

_T_ é o custo de calcular uma única posição com um algoritmo exato, e _P(n, k)_ é o custo de montar a tabela de probabilidades.

## Simulador interativo

Uma página que executa o algoritmo exato passo a passo no navegador: compara cada posição de `s` com as sequências de B, monta o vetor `r` e lista as subcadeias específicas.

* English: https://lucasbarbosarocha.github.io/SSP/?lang=en
* Português: https://lucasbarbosarocha.github.io/SSP/?lang=pt

O código da página está em `docs/` e é publicado pelo GitHub Pages. Não é o programa original rodando: é uma versão em JavaScript do mesmo algoritmo, conferida contra a implementação deste repositório.

## Definições

Distância de **Hamming**: o número de posições em que duas *strings* de mesmo comprimento diferem.

Exemplo, _s_ = CGACC, _t_ = CGTCG,

```
C G A C C
C G T C G
0 0 1 0 1
```

dist(s,t) = 2

## SSP

Dados dois conjuntos A e B de sequências e um inteiro _k_ > 0, encontrar todas as subcadeias minimais das sequências de A que tenham **pelo menos** _k_ diferenças em relação a toda subcadeia de mesmo comprimento das sequências de B, usando a distância de Hamming.

## Exemplo de saída do SSP

Tome os conjuntos A = {_s_} e B = {_t_} e _k_ = 1, para cada sequência no conjunto A, teremos um vetor de inteiros _r_ como saída, o vetor tem o comprimento da sequência _s_. Cada posição do vetor representa uma posição na sequência _s_ e o inteiro representa o comprimento da subcadeia com pelo menos _k_ diferenças.

No exemplo abaixo, para _k_ = 1, temos, por exemplo, _r[5]_ = 2, que representa a subcadeia  **CA** começando na posição **5** da sequência _s_. A subcadeia **CA** ao ser comparada com todas as subcadeias do conjunto B contém pelo menos _k = 1_ diferença(s).

```
i  1 2 3 4 5 6 7 8 9
r [3 2 1 3 2 1 2 1 1]
s  T G A G C A T A A
t  T G C T C T G G C
```

Quando não existe resposta para uma posição, isto é, nenhuma subcadeia que começa ali alcança _k_ diferenças antes do fim da sequência, os programas gravam `-1`.

**Obs.** Neste exemplo os índices vão de 1 até _|s|_; nos programas, vão de 0 até _|s| - 1_.

## Como as heurísticas funcionam

As duas começam do mesmo jeito: em vez de resolver todas as posições de _s_, executam o algoritmo exato em cerca de log₂ _m_ posições igualmente espaçadas (_m_ = |_s_|), chamadas **posições exatas**. As demais, as **posições deduzidas**, são estimadas:

* **Heurística 1 (H1):** percorre _s_ da esquerda para a direita. Se a posição anterior tem comprimento _l_, sorteia _l_ - 1, _l_ ou _l_ + 1, com pesos dados pela probabilidade de cada comprimento ser a resposta. Essa probabilidade depende só de _k_ e do comprimento da sequência.
* **Heurística 2 (H2):** liga cada par de posições exatas vizinhas por um segmento de reta e lê nessa reta os valores intermediários.

Para _s_ = TGAGAATCTCGGAA, _t_ = TGCTCTGGCCGTGT e _k_ = 2, as posições exatas são 1, 4, 7, 10 e 13:

```
i                  1 2 3 4 5 6 7 8 9 10 11 12 13 14
s                  T G A G A A T C T C  G  G  A  A
posições exatas    4 ? ? 3 ? ? 6 ? ? 4  ?  ?  2  ?
resposta exata     4 4 3 3 2 5 6 6 5 4  4  3  2 -1
```

## Resultados

Tempos e qualidade medidos na [dissertação](https://posgraduacao.ufms.br/portal/trabalho-arquivos/download/7645) (seção 4.3), com _k_ = 20 e 100 sequências no conjunto A. O conjunto B tem 1 milhão de sequências, exceto na última linha, em que tem 10 mil. As heurísticas usam o KHD nas posições exatas.

| Dados | Comprimento | KHD | H1 | H2 | Erro médio H1 | Erro médio H2 |
|---|---|---|---|---|---|---|
| Metagenomas Tara Oceans | ~100 | 5h56 | 4h12 | 4h10 | 2,8 | 1,6 |
| Bactérias (NCBI) | 100 a 200 | 7h33 | 4h41 | 4h31 | 7,9 | 5,5 |
| Bactérias (NCBI) | 800 a 1.000 | 418h59 | 71h31 | 70h10 | 24,9 | 19,3 |
| Bactérias (NCBI) | 8.000 a 10.000 | 386h00 | 9h13 | 8h39 | 264,7 | 155,2 |

O erro médio é a diferença absoluta entre o comprimento estimado e o exato, em média por posição e depois por sequência.

* O ganho de tempo cresce com o comprimento das sequências: H2 foi cerca de 1,4 vez mais rápida que o KHD nas sequências de ~100 e 44 vezes nas de 8.000 a 10.000.
* O erro também cresce, porque as posições exatas ficam mais distantes entre si. As heurísticas são mais indicadas quando uma aproximação basta.
* H2 errou menos que H1 nos quatro casos.
* A versão paralela de H2 chegou a um speedup médio de 16,7 com 20 processadores.

## Começando

### Pré-requisitos

* `g++` com suporte a C++11 e `make`
* Uma implementação de MPI, como o Open MPI (só para a versão paralela)

## Programas

Os algoritmos exatos e as abordagens heurísticas utilizam três parâmetros como entrada: dois arquivos fasta (Conjunto A e Conjunto B) com sequências e um inteiro _k_.

### Entrada

Os conjuntos A e B são arquivos FASTA em que cada sequência ocupa **uma única linha**, logo abaixo do seu rótulo. Sequências quebradas em várias linhas, comuns no formato FASTA, não são aceitas. A pasta `Entradas` tem dois arquivos de exemplo.

**Exemplo de modelo correto:**

```
> Rótulo 1
Sequence 1
> Rótulo 2
Sequence 2
```

O inteiro _k_ representa a quantidade de diferenças (pelo menos _k_ diferenças) que cada subcadeia do Conjunto A terá ao ser comparada com todas as subcadeias do Conjunto B.

### Saída

Um arquivo `.csv` na pasta `Saidas`, criada no diretório em que o programa é executado. Para cada sequência do Conjunto A são gravadas três linhas: o rótulo, os índices das posições (a partir de 0) e o vetor _r_ (ver **Exemplo de saída do SSP**), com `-1` onde não há resposta.

## Exato - Algoritmo exato
### khammingDiference1 (Versão Cúbica) e khammingDiference2 (Versão Quadrática)
Acessar a pasta **Exato**:
```
make
```

### Execução
```
./khammingDiference1 ../Entradas/alpha.fasta ../Entradas/beta.fasta 5
./khammingDiference2 ../Entradas/alpha.fasta ../Entradas/beta.fasta 5
```

## Heurísticas
### Heurística 1 e Heurística 2
Acessar a pasta **Heuristica**:
```
make
```

### Execução
```
./khammingDiference2H1 ../Entradas/alpha.fasta ../Entradas/beta.fasta 5
./khammingDiference2H2 ../Entradas/alpha.fasta ../Entradas/beta.fasta 5
```

## Paralelo
### Versão paralela da Heurística 2
Acessar a pasta **Paralelo**:
```
make
```

### Execução
```
mpirun -np 3 ./khammingDiference2H2-P ../Entradas/alpha.fasta ../Entradas/beta.fasta 5
```

Para usar várias máquinas, acrescente `-hostfile maquinas`, em que `maquinas` lista um computador por linha. O arquivo da pasta traz os nós do cluster usado no mestrado; troque pelos seus.

O processo 0 distribui as sequências de A e os demais calculam, por isso são necessários pelo menos 2 processos. Cada processo reserva cerca de 500 MB de memória. A saída fica em arquivos `saida-arquivo-N`, um por processo de cálculo, com um vetor _r_ por linha, na ordem das sequências de A.

## Limitações conhecidas

* A implementação de H2 difere do pseudocódigo da dissertação em três detalhes: trunca o valor lido na reta em vez de arredondar; não interpola o último trecho quando o comprimento da sequência não é múltiplo do espaçamento; e, depois da última posição exata, grava _k_ quando esse comprimento ainda cabe na sequência, em vez de `-1`.
* A versão paralela segue a mesma implementação de H2 e produz os mesmos valores.
* H1 usa sorteio, mas com semente fixa: a mesma entrada gera sempre a mesma saída.
* Em sequências longas com _k_ muito pequeno, a tabela de probabilidades de H1 perde precisão numérica.

## Publicações

* L. B. Rocha. **Abordagens para o Problema da Seleção das Subcadeias Específicas utilizando a Distância de Hamming**. Dissertação de mestrado, FACOM/UFMS, 2020. [PDF no site da UFMS](https://posgraduacao.ufms.br/portal/trabalho-arquivos/download/7645)
* L. B. Rocha, S. S. Adi, M. A. Stefanes, E. Araujo. **Heuristics for the Specific Substring Problem with Hamming Distance**. IEEE BIBE, 2019, p. 250-257. [IEEE Xplore](https://ieeexplore.ieee.org/document/8941997)
* L. B. Rocha, S. S. Adi, E. Araujo. **Specific Substring Problem: an application in bioinformatics**. BSB, 2018. [SBC OpenLib](https://sol.sbc.org.br/index.php/bsb_estendido/article/view/8801)

## Autores/Colaboradores

* Lucas Barbosa Carinhanha Rocha
* Francisco Eloi Soares de Araujo
* Said Sadique Adi
* Marco Aurelio Stefanes

## Agradecimentos
* Universidade Federal de Mato Grosso do Sul
* Universidade Federal do Rio Grande do Norte
* CAPES
