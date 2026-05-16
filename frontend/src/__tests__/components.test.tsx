import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Card, { CardBody } from '../components/ui/Card';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Cliquer</Button>);
    expect(screen.getByText('Cliquer')).toBeDefined();
  });

  it('shows loading state', () => {
    render(<Button loading>Cliquer</Button>);
    expect(screen.getByText('Chargement...')).toBeDefined();
  });

  it('is disabled when loading', () => {
    render(<Button loading>Cliquer</Button>);
    const btn = screen.getByRole('button');
    expect(btn.hasAttribute('disabled')).toBe(true);
  });

  it('calls onClick when clicked', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Cliquer</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Nom" value="" onChange={() => {}} />);
    expect(screen.getByText('Nom')).toBeDefined();
  });

  it('shows error message', () => {
    render(<Input label="Tel" value="" onChange={() => {}} error="Champ requis" />);
    expect(screen.getByText('Champ requis')).toBeDefined();
  });

  it('calls onChange on input', () => {
    const onChange = jest.fn();
    render(<Input label="Test" value="" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hello' } });
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Badge', () => {
  it('renders with correct text', () => {
    render(<Badge variant="success">Validé</Badge>);
    expect(screen.getByText('Validé')).toBeDefined();
  });

  it('applies success variant classes', () => {
    render(<Badge variant="success">OK</Badge>);
    const badge = screen.getByText('OK');
    expect(badge.className).toContain('green');
  });

  it('applies danger variant classes', () => {
    render(<Badge variant="danger">Erreur</Badge>);
    const badge = screen.getByText('Erreur');
    expect(badge.className).toContain('red');
  });
});

describe('Card', () => {
  it('renders children', () => {
    render(<Card><CardBody>Contenu</CardBody></Card>);
    expect(screen.getByText('Contenu')).toBeDefined();
  });

  it('applies custom className', () => {
    const { container } = render(<Card className="custom-class"><CardBody>Test</CardBody></Card>);
    expect(container.firstChild?.className).toContain('custom-class');
  });
});
