import AllnovaPremiumSelect from "../../../../../../../shared/ui/PremiumSelect";
import { ContentSkeleton } from "../../../../components/loading/Loading";
import React from "react";
import { useFormikContext, Field, ErrorMessage } from "formik";
import type { CatalogueFormValues } from "../CreateCatalogue";
import { useTaxonomy } from "../../../../hooks/useTaxonomy";

const BasicInfo: React.FC = () => {
  const { values, setFieldValue, setValues } = useFormikContext<CatalogueFormValues>();
  const taxonomy = useTaxonomy();
  return (
    <div className='nova-editor-stage nova-stage-overview space-y-6 animate-in fade-in duration-500'>
      <section>
        <h3 className='text-lg font-bold text-gray-900'>Service overview</h3>
        <p className='text-sm text-gray-500'>
          Introduce your service and help clients understand what you offer.
        </p>
      </section>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='space-y-4'>
          <label className='block text-sm font-semibold text-gray-700'>
            Title
          </label>
          <Field
            name='title' maxLength={150}
            type='text'
            className='w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500'
            placeholder='e.g. Responsive website development'
          />
          <ErrorMessage name='title' maxLength={150}>
            {(msg) => <div className='text-xs text-red-500'>{msg}</div>}
          </ErrorMessage>
        </div>
        <div className='space-y-4'>
          <label className='block text-sm font-semibold text-gray-700'>
            Category
          </label>
          <AllnovaPremiumSelect
            name='category'
            value={values.category}
            disabled={taxonomy.isPending || taxonomy.isError}
            onChange={(event) => {
              const category = taxonomy.data?.find((item) => item.name === event.target.value);
              void setValues({ ...values, category: event.target.value, professionalCategory: category?.id ?? null, professionalSubcategory: null });
            }}
            className='w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500'
          >
            <option value=''>Select category</option>
            {values.category && !taxonomy.data?.some((item) => item.name === values.category) && <option value={values.category}>{values.category} (existing)</option>}
            {taxonomy.data?.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
          </AllnovaPremiumSelect>
          {taxonomy.isPending && <ContentSkeleton variant="form" label="Loading categories..."/>}
          {taxonomy.isError && <p role='alert' className='text-xs text-red-700'>Could not load categories. <button type='button' onClick={() => void taxonomy.refetch()} className='underline'>Retry</button></p>}
          <ErrorMessage name='category'>
            {(msg) => <div className='text-xs text-red-500'>{msg}</div>}
          </ErrorMessage>
        </div>
        {values.professionalCategory && <div className='space-y-4'>
          <label htmlFor='catalogue-subcategory' className='block text-sm font-semibold text-gray-700'>Subcategory (optional)</label>
          <AllnovaPremiumSelect id='catalogue-subcategory' value={values.professionalSubcategory ?? ""} onChange={(event) => void setFieldValue("professionalSubcategory", event.target.value ? Number(event.target.value) : null)} className='w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500'>
            <option value=''>Select subcategory</option>
            {values.professionalSubcategory && !taxonomy.data?.find((item) => item.id === values.professionalCategory)?.subcategories.some((item) => item.id === values.professionalSubcategory) && <option value={values.professionalSubcategory}>Existing subcategory (inactive)</option>}
            {taxonomy.data?.find((item) => item.id === values.professionalCategory)?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </AllnovaPremiumSelect>
        </div>}
      </div>
      <div className='space-y-4'>
        <label className='block text-sm font-semibold text-gray-700'>
          Service summary
        </label>
        <Field
          as='textarea'
          name='summary' maxLength={1000}
          className='w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500 h-32'
          placeholder='Briefly describe your service...'
        />
        <ErrorMessage name='summary' maxLength={1000}>
          {(msg) => <div className='text-xs text-red-500'>{msg}</div>}
        </ErrorMessage>
      </div>
    </div>
  );
};

export default BasicInfo;
