import React from 'react';
import { createPortal } from 'react-dom';
import { Modal, ModalFooter, ModalBody, Button } from 'reactstrap';



const DeleteShopCartModal = (props) => {

    let handleCloseModal = () => {
        props.closeModal()
    }
    let handleDelete = () => {
        props.handleDeleteShopCart()
    }
    
    // Use React Portal to render modal outside the table structure
    const modalContent = (
        <Modal isOpen={props.isOpenModal} className={'booking-modal-container'}
            size="md" centered
        >
            <div className="modal-header">
                <h5 className="modal-title">Bạn chắc chắn muốn bỏ sản phẩm này?</h5>
                <button onClick={handleCloseModal} type="button" className="btn btn-time" aria-label="Close">X</button>
            </div>
            <ModalBody>
                <div style={{ padding: '10px 20px', fontSize: '20px' }} className="row">
                    {props.name}

                </div>
            </ModalBody>
            <ModalFooter>
                <Button
                    color="primary"
                    onClick={handleDelete}
                >
                    Thực hiện
                </Button>
                {' '}
                <Button onClick={handleCloseModal}>
                    Hủy
                </Button>
            </ModalFooter>
        </Modal>
    );
    
    // Render modal using portal to body, outside the table structure
    return props.isOpenModal ? createPortal(modalContent, document.body) : null;
}
export default DeleteShopCartModal;