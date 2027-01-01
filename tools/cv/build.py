"""Builds the CV PDFs (EN and ES) with headless Chrome: python3 tools/cv/build.py"""
import html, pathlib, subprocess, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CSS = """
@page{size:A4;margin:14mm 16mm}
*{box-sizing:border-box}
body{margin:0;font:9.8pt/1.45 "Helvetica Neue",Helvetica,Arial,sans-serif;color:#1b1f24}
a{color:inherit;text-decoration:none}
header{border-bottom:2px solid #123c33;padding-bottom:9px;margin-bottom:12px}
h1{font-size:27pt;line-height:1.1;margin:0;letter-spacing:-.5px;color:#123c33}
.head{font-size:11.5pt;font-weight:600;margin:4px 0 5px}
.contact,.dates,.stack{color:#56606a}
.contact{font-size:9.2pt}
h2{font-size:10pt;text-transform:uppercase;letter-spacing:1.3px;color:#123c33;margin:16px 0 6px;break-after:avoid}
h3{font-size:10.8pt;margin:0;break-after:avoid}
.row{display:flex;justify-content:space-between;gap:16px;align-items:baseline;break-after:avoid;margin-top:9px}
.dates{font-size:9.2pt;white-space:nowrap}
h4{font-size:9.8pt;margin:8px 0 1px;break-after:avoid}
.stack{font-weight:400;font-size:9.2pt}
p{margin:2px 0}
.keep{break-after:avoid}
ul{margin:3px 0 0;padding-left:15px}
li{margin:2.5px 0;break-inside:avoid}
li::marker{color:#123c33}
"""
LINKS = '<a href="mailto:contact@caloto.dev">contact@caloto.dev</a> · <a href="https://caloto.dev">caloto.dev</a> · <a href="https://www.linkedin.com/in/alfredocaloto">linkedin.com/in/alfredocaloto</a>'
CV = {
"en": dict(
 out="alfredo-caloto-cv.pdf", title="Alfredo Caloto: CV",
 head="Solution Architect & Tech Lead for payment platforms", place="Asturias, Spain",
 profile=("Profile", "I design and build the systems that move money between shoppers, sellers, marketplaces and payment providers. I am technical lead of an Adyen and Mirakl connector, I built the reconciliation of a Stripe payments hub, and I advise companies on their Stripe projects. At Seidor I went from Backend Developer to Tech Lead in two and a half years. I have also published three mobile apps of my own."),
 exp="Experience",
 jobs=[
  ("Seidor · Tech Lead, marketplace payments platform", "Feb 2025 – Present", [
   ("Adyen–Mirakl connector", "TypeScript, Node.js, GraphQL, PostgreSQL, AWS Lambda, SQS", [
    "Technical lead of the platform that keeps sellers, KYC, payments, commissions and payouts in sync between European marketplaces and Adyen.",
    "Built the capture and refund flows: queues, webhooks, idempotency and confirmation back to Mirakl.",
    "Made payout retries safe, so a rejected transfer can be paid once the seller's account is fixed.",
    "Ran production migrations of marketplaces to the new version of the connector.",
    "Started and built an AI assistant in Slack that answers operational questions and helps diagnose failed payouts.",
    "Direct technical contact for international stakeholders, in English."]),
   ("Stripe payments hub for an insurance group, since July 2026", "Java 21, Spring Boot, Kafka, SQL Server, Azure", [
    "Main author of the reconciliation: matching of Stripe settlements and SEPA remittances, handling of mismatches, a file for each business and a reprocessing API.",
    "Redesigned the matching to stream and write in blocks, so large settlements run with bounded memory.",
    "Built the delivery of notifications to each business: HMAC signatures, retries, dead-letter queue, isolation per business and audited replay."]),
   ("Stripe consulting, since 2025", "", [
    "Assessments, migrations and pre-sales: technical proposals, Stripe Billing proofs of concept and revenue recognition.",
    "Took part in moving a subscription business from Redsys to Stripe, with SEPA mandates and saved cards."])]),
  ("Seidor · Senior Backend Engineer, Adyen integration", "Jan 2024 – Feb 2025", ["Core connector services, asynchronous pipelines on AWS SQS, and syncing of tax, bank and KYC data between Adyen and Mirakl."]),
  ("Seidor · Senior Backend Engineer, SAP Commerce", "Jun 2023 – Jan 2024", ["Purchase and financing flows for a vehicle marketplace, with Java and Spring on SAP Commerce Cloud."]),
  ("Seidor · Backend Developer, marketplace integrations", "Sep 2022 – Jun 2023", ["Serverless services on AWS Lambda connecting Mirakl with enterprise systems, and end-to-end test automation."]),
  ("Capgemini · Software Engineer, for Inditex", "Jul 2021 – Sep 2022", ["Moved a warehouse management system from a monolith to Java and Spring Boot microservices. Built a high-volume message router with Kafka, MongoDB and IBM MQ."])],
 apps=("My own products", "Designed, built and published on my own.", [
  ("SpendFlex", "https://caloto.dev/spendflex/", "iOS and Android. A private expense tracker with no account and no bank connection: widgets, on-device receipt scanning and encrypted iCloud backup."),
  ("PartyKit", "https://caloto.dev/partykit/", "iOS and Android. 18 party games on one phone, all offline."),
  ("Flipjury", "https://caloto.dev/flipjury/", "iOS. Blind group ratings for films, series, games and books, on Supabase and PostgreSQL.")]),
 skills=("Technologies", [("Payments", "Stripe (Billing, Checkout, Elements, Reports API), Adyen, Mirakl, Redsys, SEPA, KYC, reconciliation"), ("Backend", "TypeScript, Node.js, Java, Spring Boot, Python, GraphQL, REST, Kafka"), ("Data and cloud", "PostgreSQL, SQL Server, MongoDB, AWS (Lambda, SQS), Azure, Docker, Kubernetes"), ("Mobile and web", "React Native, Expo, React, Supabase")]),
 edu=("Certifications, education and languages", [("Stripe Certified Professional", "Billing Architect (2025) and Implementation Architect (2024)"), ("Stripe Certified Associate Architect", "2024"), ("BSc in Computer Engineering", "University of Oviedo"), ("Higher Technician in Web Application Development", "IES Doctor Fleming, 2015"), ("Languages", "Spanish (native), English (professional)")])),
"es": dict(
 out="alfredo-caloto-cv-es.pdf", title="Alfredo Caloto: CV",
 head="Solution Architect y Tech Lead de plataformas de pago", place="Asturias, España",
 profile=("Perfil", "Diseño y construyo los sistemas que mueven dinero entre compradores, vendedores, marketplaces y proveedores de pago. Lidero técnicamente un conector entre Adyen y Mirakl, he construido la conciliación de un hub de pagos sobre Stripe y asesoro a empresas en sus proyectos con Stripe. En Seidor pasé de Backend Developer a Tech Lead en dos años y medio. Por mi cuenta he publicado tres apps móviles."),
 exp="Experiencia",
 jobs=[
  ("Seidor · Tech Lead, plataforma de pagos para marketplaces", "Feb. 2025 – actualidad", [
   ("Conector Adyen–Mirakl", "TypeScript, Node.js, GraphQL, PostgreSQL, AWS Lambda, SQS", [
    "Lidero técnicamente la plataforma que sincroniza vendedores, KYC, cobros, comisiones y pagos entre marketplaces europeos y Adyen.",
    "Desarrollé los procesos de captura y devolución: colas, webhooks, idempotencia y confirmación a Mirakl.",
    "Hice seguros los reintentos de pagos, para que una transferencia rechazada se pueda pagar cuando la cuenta del vendedor ya está arreglada.",
    "Llevé a producción migraciones de marketplaces a la nueva versión del conector.",
    "Creé por iniciativa propia un asistente de IA en Slack que responde preguntas operativas y ayuda a diagnosticar pagos fallidos.",
    "Soy interlocutor técnico directo de clientes internacionales, en inglés."]),
   ("Hub de pagos sobre Stripe para un grupo asegurador, desde julio de 2026", "Java 21, Spring Boot, Kafka, SQL Server, Azure", [
    "Autor principal de la conciliación: cuadre de liquidaciones de Stripe y remesas SEPA, gestión de descuadres, fichero por negocio y API de reproceso.",
    "Rediseñé el cuadre para leer en streaming y escribir por bloques, de modo que las liquidaciones grandes se procesan con memoria acotada.",
    "Construí la entrega de avisos a cada negocio: firma HMAC, reintentos, cola de fallidos, aislamiento por negocio y reenvío auditado."]),
   ("Consultoría Stripe, desde 2025", "", [
    "Análisis, migraciones y preventa: propuestas técnicas, pruebas de concepto de Stripe Billing y reconocimiento de ingresos.",
    "Participé en el paso de Redsys a Stripe de un negocio de suscripciones, con mandatos SEPA y tarjetas guardadas."])]),
  ("Seidor · Senior Backend Engineer, integración con Adyen", "Ene. 2024 – feb. 2025", ["Servicios centrales del conector, procesos asíncronos con AWS SQS y sincronización de datos fiscales, bancarios y de KYC entre Adyen y Mirakl."]),
  ("Seidor · Senior Backend Engineer, SAP Commerce", "Jun. 2023 – ene. 2024", ["Flujos de compra y financiación de un marketplace de vehículos, con Java y Spring sobre SAP Commerce Cloud."]),
  ("Seidor · Backend Developer, integraciones de marketplaces", "Sept. 2022 – jun. 2023", ["Servicios serverless en AWS Lambda que conectan Mirakl con sistemas de empresa, y pruebas automáticas de extremo a extremo."]),
  ("Capgemini · Software Engineer, para Inditex", "Jul. 2021 – sept. 2022", ["Paso de un sistema de gestión de almacenes de monolito a microservicios con Java y Spring Boot. Enrutador de mensajes de alto volumen con Kafka, MongoDB e IBM MQ."])],
 apps=("Productos propios", "Los diseño, desarrollo y publico en solitario.", [
  ("SpendFlex", "https://caloto.dev/spendflex/es/", "iOS y Android. Control de gastos privado, sin cuenta ni conexión bancaria: widgets, lectura de tickets en el dispositivo y copia cifrada en iCloud."),
  ("PartyKit", "https://caloto.dev/partykit/es/", "iOS y Android. 18 juegos de fiesta en un solo móvil, todos sin conexión."),
  ("Flipjury", "https://caloto.dev/flipjury/es/", "iOS. Valoraciones a ciegas en grupo de películas, series, juegos y libros, con Supabase y PostgreSQL.")]),
 skills=("Tecnologías", [("Pagos", "Stripe (Billing, Checkout, Elements, Reports API), Adyen, Mirakl, Redsys, SEPA, KYC, conciliación"), ("Backend", "TypeScript, Node.js, Java, Spring Boot, Python, GraphQL, REST, Kafka"), ("Datos y nube", "PostgreSQL, SQL Server, MongoDB, AWS (Lambda, SQS), Azure, Docker, Kubernetes"), ("Móvil y web", "React Native, Expo, React, Supabase")]),
 edu=("Certificaciones, formación e idiomas", [("Stripe Certified Professional", "Billing Architect (2025) e Implementation Architect (2024)"), ("Stripe Certified Associate Architect", "2024"), ("Grado en Ingeniería Informática", "Universidad de Oviedo"), ("Técnico Superior en Desarrollo de Aplicaciones Web", "IES Doctor Fleming, 2015"), ("Idiomas", "español (nativo), inglés (profesional)")])),
}
e = html.escape
ul = lambda items: "<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"
pairs = lambda rows: ul(f"<b>{e(a)}:</b> {e(b)}" for a, b in rows)
def page(lang, c):
    o = [f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><title>{e(c["title"])}</title><style>{CSS}</style>',
         f'<header><h1>Alfredo Caloto</h1><div class="head">{e(c["head"])}</div><div class="contact">{e(c["place"])} · {LINKS}</div></header>',
         f'<h2>{e(c["profile"][0])}</h2><p>{e(c["profile"][1])}</p><h2>{e(c["exp"])}</h2>']
    for name, dates, body in c["jobs"]:
        o.append(f'<div class="row"><h3>{e(name)}</h3><span class="dates">{e(dates)}</span></div>')
        for b in body:
            if isinstance(b, str): o.append(f"<p>{e(b)}</p>")
            else:
                stack = f' <span class="stack">{e(b[1])}</span>' if b[1] else ""
                o.append(f"<h4>{e(b[0])}{stack and ' ·'}{stack}</h4>" + ul(map(e, b[2])))
    t, intro, apps = c["apps"]
    o.append(f'<h2>{e(t)}</h2><p class="keep">{e(intro)}</p>' + ul(f'<b><a href="{u}">{e(n)}</a>:</b> {e(d)}' for n, u, d in apps))
    o.append(f'<h2>{e(c["skills"][0])}</h2>{pairs(c["skills"][1])}<h2>{e(c["edu"][0])}</h2>{pairs(c["edu"][1])}')
    return "".join(o)
for lang, c in CV.items():
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d, "cv.html"); src.write_text(page(lang, c), "utf-8")
        out = ROOT / "assets/brand" / c["out"]
        subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={d}/p", f"--print-to-pdf={out}", src.as_uri()], check=True, capture_output=True)
        print(out.name)
