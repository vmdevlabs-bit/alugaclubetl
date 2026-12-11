import Link from "next/link";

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
          O Aluga Clube TL é um site de divulgação de ranchos, clubes, salões e campos de futebol society em Três
          Lagoas (MS). Conectamos quem procura um espaço para festa, evento ou jogo (&quot;interessado&quot;) com
          o dono do espaço (&quot;locador&quot;), para que negociem diretamente.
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
        <p>O uso da plataforma como interessado é gratuito e não exige cadastro nem login.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">2. Donos de espaço (locadores)</h2>
        <p>
          Quem cadastra e anuncia um espaço segue, além destes termos gerais, as regras específicas dos{" "}
          <Link href="/termos/locador" className="underline">
            Termos de Local/Serviços
          </Link>{" "}
          — declaração de propriedade/autorização, veracidade do anúncio, análise e moderação, e condições dos
          planos pagos.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">3. Segurança e golpes</h2>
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
        <h2 className="font-medium">4. Dados pessoais</h2>
        <p>
          O tratamento de dados pessoais de interessados e donos é descrito na nossa{" "}
          <Link href="/privacidade" className="underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">5. Alterações destes termos</h2>
        <p>
          Podemos atualizar estes termos para refletir mudanças no serviço ou na legislação. A versão em vigor é
          sempre a publicada nesta página.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">6. Foro e legislação</h2>
        <p>
          Estes termos são regidos pela legislação brasileira. Fica eleito o foro da comarca de Três Lagoas (MS)
          para dirimir eventuais controvérsias.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">7. Contato</h2>
        <p>
          Dúvidas sobre estes termos: <a href="mailto:vmdevlabs@gmail.com" className="underline">vmdevlabs@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
