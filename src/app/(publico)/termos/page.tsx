export const metadata = {
  title: "Termos de Uso — Aluga Clube TL",
};

export default function TermosPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 text-sm leading-relaxed">
      <h1 className="text-xl font-semibold">Termos de Uso</h1>
      <p className="text-muted-foreground">Última atualização: dezembro de 2026.</p>

      <section className="space-y-2">
        <h2 className="font-medium">1. O que é o Aluga Clube TL</h2>
        <p>
          O Aluga Clube TL é um site de divulgação de chácaras, ranchos, clubes e salões com piscina em Três
          Lagoas (MS). Conectamos quem procura um espaço para festa ou evento (&quot;interessado&quot;) com o
          dono do espaço (&quot;locador&quot;), para que negociem diretamente.
        </p>
        <p>
          <strong>
            O Aluga Clube TL só divulga anúncios. Não somos parte, intermediário ou fiador de nenhuma locação, não
            recebemos, guardamos ou repassamos valores de aluguel, sinal ou saldo, e não garantimos a existência,
            disponibilidade, qualidade ou condições do espaço anunciado.
          </strong>{" "}
          Preços, datas, sinal, saldo e demais condições são combinados exclusivamente entre interessado e
          locador, por fora da plataforma.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">2. Cadastro do dono do espaço</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Ao cadastrar um espaço, o dono declara, sob sua responsabilidade, ser o proprietário do imóvel ou ter
            autorização do proprietário para anunciá-lo e alugá-lo.
          </li>
          <li>As informações do anúncio (fotos, descrição, preço, estrutura) devem ser verdadeiras e atuais.</li>
          <li>
            Todo anúncio passa por análise do Aluga Clube TL antes de ser publicado, e pode ser pausado ou
            removido a qualquer momento em caso de denúncia, informação falsa ou descumprimento destes termos.
          </li>
          <li>O endereço completo do espaço é privado e nunca é exibido publicamente — só o bairro aparece no site.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">3. Planos e cobrança</h2>
        <p>
          O cadastro e a divulgação do anúncio são gratuitos. O plano Completo é opcional, pago por Pix recorrente,
          e dá acesso a ferramentas extras de gestão (agenda, reservas, calendário público) e destaque na busca do
          site. Condições de preço, cobrança e cancelamento são detalhadas na tela &quot;Meu plano&quot;, dentro do
          painel do dono.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">4. Segurança e golpes</h2>
        <p>
          Golpes envolvendo aluguel de temporada existem e o Aluga Clube TL atua para reduzir o risco (análise de
          anúncios, denúncias, selo de verificação), mas isso não elimina o risco por completo.{" "}
          <strong>
            Nunca pague sinal ou qualquer valor sem visitar o espaço pessoalmente ou confirmar os dados do dono por
            outros meios.
          </strong>{" "}
          Caso identifique um anúncio suspeito, use o botão &quot;Denunciar anúncio&quot; na página do espaço.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">5. Dados pessoais</h2>
        <p>
          O tratamento de dados pessoais de interessados e donos é descrito na nossa{" "}
          <a href="/privacidade" className="underline">
            Política de Privacidade
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">6. Alterações destes termos</h2>
        <p>
          Podemos atualizar estes termos para refletir mudanças no serviço ou na legislação. A versão em vigor é
          sempre a publicada nesta página.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">7. Foro e legislação</h2>
        <p>
          Estes termos são regidos pela legislação brasileira. Fica eleito o foro da comarca de Três Lagoas (MS)
          para dirimir eventuais controvérsias.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">8. Contato</h2>
        <p>
          Dúvidas sobre estes termos: <a href="mailto:vmdevlabs@gmail.com" className="underline">vmdevlabs@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
