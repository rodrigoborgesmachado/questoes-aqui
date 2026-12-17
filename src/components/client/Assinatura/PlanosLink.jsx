import React from 'react';
import { Link } from 'react-router-dom';
import { campanhaAtiva, linkAviso } from '../../../utils/avisoCupom';

// O link com cupom recarrega a página para o código ser preenchido nos planos.
const PlanosLink = ({ className, children }) => (campanhaAtiva()
    ? <a href={linkAviso} className={className}>{children}</a>
    : <Link to="/planos" className={className}>{children}</Link>);

export default PlanosLink;
