import Link from "next/link";

export const metadata = {
  title: "Termos de Local/Serviços — Aluga Clube TL",
};

export default function TermosLocadorPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 text-sm leading-relaxed">
      <h1 className="text-xl font-semibold">Termos de Local/Serviços</h1>
      <p className="text-muted-foreground">Última atualização: dezembro de 2026.</p>

      <section className="space-y-2">
        <h2 className="font-medium">1. Quem este documento é para</h2>
        <p>
          Este documento vale para quem cadastra e anuncia um espaço (rancho, clube, salão, campo de futebol
          society) no Aluga Clube TL — o &quot;locador&quot;. Quem busca e aluga um espaço segue os{" "}
          <Link href="/termos" className="underline">
            Termos de Uso
          </Link>{" "}
          gerais.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">2. Declaração de propriedade ou autorização</h2>
        <p>
          Ao cadastrar um espaço, você declara, sob sua responsabilidade, ser o proprietário do imóvel ou ter
          autorização do proprietário para anunciá-lo e alugá-lo. Essa declaração é obrigatória pra publicar
          qualquer anúncio.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">3. Veracidade do anúncio</h2>
        <p>Fotos, descrição, preço, estrutura e demais informações do anúncio devem ser verdadeiras e atuais.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">4. Análise e moderação</h2>
        <p>
          Todo anúncio passa por análise antes de ser publicado (mínimo de fotos, declaração de autorização,
          aceite destes termos) e pode ser pausado ou removido a qualquer momento em caso de denúncia, informação
          falsa ou descumprimento destes termos. Você também pode pausar ou remover seu próprio anúncio a
          qualquer momento pelo painel.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">5. Privacidade do endereço</h2>
        <p>
          O endereço completo do espaço é privado e nunca aparece no site público — só o bairro é exibido.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">6. A plataforma não participa da locação</h2>
        <p>
          O Aluga Clube TL só divulga. Preço, sinal, saldo, condições e eventuais contratos são combinados
          exclusivamente entre você e o interessado, por fora da plataforma.{" "}
          <strong>
            O Aluga Clube TL não é parte, intermediário ou fiador de nenhuma locação, e não recebe, guarda ou
            repassa nenhum valor da locação.
          </strong>
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">7. Planos e cobrança</h2>
        <p>
          Cadastro e divulgação do anúncio são gratuitos. Os planos Plus e Pro são opcionais, cobrados por Pix
          recorrente, e dão acesso a agenda, reservas, calendário público, destaque na busca (Plus/Pro) e
          inventário (Pro). Condições detalhadas na tela &quot;Meu plano&quot;, dentro do painel.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">8. Horários e reservas que você registra</h2>
        <p>
          Datas, horários, valores, sinal e observações que você registra na agenda e nas reservas são anotações
          suas, para sua própria organização — não constituem cobrança nem comprovante de pagamento processado
          pela plataforma.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">9. Dados pessoais</h2>
        <p>
          O tratamento de dados pessoais de donos é descrito na nossa{" "}
          <Link href="/privacidade" className="underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">10. Alterações destes termos</h2>
        <p>
          Podemos atualizar estes termos para refletir mudanças no serviço ou na legislação. A versão em vigor é
          sempre a publicada nesta página; o aceite registrado no cadastro do espaço corresponde à versão vigente
          naquele momento.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">11. Foro e legislação</h2>
        <p>
          Estes termos são regidos pela legislação brasileira. Fica eleito o foro da comarca de Três Lagoas (MS)
          para dirimir eventuais controvérsias.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">12. Contato</h2>
        <p>
          Dúvidas sobre estes termos: <a href="mailto:vmdevlabs@gmail.com" className="underline">vmdevlabs@gmail.com</a>.
        </p>
      </section>
    </div>
  );
}
