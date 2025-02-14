import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';

interface AddCategoryProps {
  dialogKey: string;
}

const AddCategory: React.FC<AddCategoryProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const AddCategory = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold mb-6">Add Category</h2>
        </DialogHeader>
        <div>
          <h4 className="text-xs mb-2">Category</h4>
          <div className="flex flex-col items-center">
            <input
              name="addCategory"
              type="text"
              placeholder="Add Category"
              className="py-2 px-3 w-full mb-12 text-xs"
            />
            <Button className="w-28" onClick={AddCategory}>
              Add
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddCategory;
