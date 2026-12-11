const transitions = {
  DISPONIBLE: 'CONFIRMADO',
  CONFIRMADO: 'EN_CAMINO',
  EN_CAMINO: 'ENTREGADO',
};

export function canTransitionGroupState(current, next) {
  return transitions[current] === next;
}

export function requestStateForGroup(next) {
  const states = {
    CONFIRMADO: 'CONFIRMADA',
    EN_CAMINO: 'EN_CAMINO',
    ENTREGADO: 'ENTREGADA',
  };
  return states[next];
}
