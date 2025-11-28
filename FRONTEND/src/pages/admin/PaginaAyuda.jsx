<table className="table table-hover align-middle fs-5"
    style={{
        '--bs-table-bg': 'transparent',
        '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)',
        '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)',
        '--bs-table-color': 'white'
    }}>

    <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
        <tr className='fs-6 align-middle'>
            <th className="text-white fw-bold fs-5">ID</th>
            <th className="text-white fw-bold">Plano</th>
            <th className="text-white fw-bold">Cliente</th>
            <th className='text-white'>Nombre Dueño</th>
            <th className='txtt-white'>Ubicacion</th>
            <th className="text-white">Dirección</th>
            <th className="text-white">Cod. Pago</th>
            <th className="text-white">Estado</th>
            <th className="text-white">FechaP</th>
            <th className="text-white">Fecha Fin</th>
            <th className="text-white">Fecha Comple</th>
            <th className="text-white">Fecha Entrega</th>
            <th className="text-white">Precio (S/)</th>
            <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Editar</th>
            <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Eliminar</th>
        </tr>
    </thead>
    <tbody className='fw-light fs-6'>
        {pedidos.map((pedido) => (
            <tr key={pedido.id}>
                <td className="fw-bold">{pedido.id}</td>
                <td>{getPlanName(pedido.idOrder)}</td>
                <td>{getClientName(pedido.clientId)}</td>
                <td>{pedido.ownerName}</td>
                <td>{pedido.ubication}</td>
                <td>{pedido.direction}</td>
                <td>{pedido.paymentCode}</td>
                <td><span className={`badge ${getRolBadge(pedido.status)}`}>{pedido.status}</span></td>
                <td>{pedido.requestDate}</td>
                <td>{pedido.paidDate}</td>
                <td>{pedido.estimatedDeliveryDate}</td>
                <td>{pedido.completedDate}</td>
                <td className="fw-bold">S/ {pedido.price?.toFixed(2)}</td>
                <td className="text-center">
                    <button className="btn btn-outline-light btn-sm" onClick={() => handleEdit(pedido.id)}>
                        <i className="bi bi-pencil-square"></i>
                    </button>
                </td>
                <td className="text-center">
                    <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(pedido.id)}>
                        <i className="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        ))}
    </tbody>
</table>
          //            <td className="text-truncate" style={{ maxWidth: '150px' }} title={pedido.ubication}>{pedido.ubication}</td>
          //            <td className="text-truncate" style={{ maxWidth: '150px' }} title={pedido.direction}>{pedido.direction}</td>
