import { Container, Row, Col } from 'react-bootstrap';

interface FooterProps {
  siteTitle?: string;
}

export default function Footer({ siteTitle = '' }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="my-md-4 pt-md-4 text-end">
      <Container>
        <Row>
          <Col>
            Copyright &copy; {currentYear} {siteTitle}
          </Col>
        </Row>
      </Container>
    </footer>
  );
}
